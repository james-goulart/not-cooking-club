"use client";

import { useEffect, useRef, useState } from "react";
import {
  AuthNotConfiguredError,
  EmailSignInError,
  MAX_REQUEST_NOTE_LENGTH,
  text,
  type CookPublic,
  type PriceChange,
} from "@/domain";
import { Price } from "@/components";
import { Button } from "@/components/ui/button";
import { authMessages } from "@/features/auth/i18n";
import { useAuth } from "@/features/auth";
import { useCart } from "@/features/cart";
import { encodeCartForLink } from "@/features/cart/link";
import { captureCheckoutEvent } from "@/features/checkout/capture";
import { shouldForgetCustomerDraft, handoffMatchesCart, handoffVisibleTo } from "@/features/checkout/customer-draft";
import { clearStoredHandoff, readStoredHandoff, writeStoredHandoff, type StoredHandoff } from "@/features/checkout/handoff-storage";
import { consumeIdempotencyKey, idempotencyKeyFor, requestFingerprint } from "@/features/checkout/idempotency";
import { checkoutMessages } from "@/features/checkout/i18n";
import { HandoffPanel } from "@/features/checkout/handoff-panel";
import {
  buildFoodRequestBody,
  foodSubtotalCents,
  isFoodRequestResponse,
  lineKey,
  parseCheckoutFailure,
  parseFoodRequestBody,
  priceCartLines,
} from "@/features/checkout/request";
import { parseWhatsAppHandoff } from "@/features/checkout/whatsapp-link";
import { useLocale } from "@/features/i18n";
import { areOrdersClosed } from "@/lib/orders-closed";
import { getPublicCatalogueAdapter } from "@/services/catalogue/browser";

const RETURN_PATH = "/checkout";

export function CheckoutForm() {
  const { locale } = useLocale();
  const { state, signInWithGoogle, signInWithEmail } = useAuth();
  const { cart, ready, clear, addDish, removeDish } = useCart();
  const copy = checkoutMessages[locale];
  const authCopy = authMessages[locale];
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [unavailableIds, setUnavailableIds] = useState<string[]>([]);
  const [priceChanges, setPriceChanges] = useState<PriceChange[]>([]);
  const [accepted, setAccepted] = useState<{ lineKey: string; prices: Record<string, number> } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [handoff, setHandoff] = useState<StoredHandoff | null>(null);
  const [loadedCook, setLoadedCook] = useState<{ cookId: string; cook: CookPublic | null } | null>(null);
  const [trackedUserId, setTrackedUserId] = useState<string | null | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [sendingLink, setSendingLink] = useState(false);
  const [linkSent, setLinkSent] = useState(false);
  const tracked = useRef(false);
  const submitLock = useRef(false);
  const currentUserId = state.status === "loading" ? undefined : (state.user?.id ?? null);
  const cook = loadedCook?.cookId === cart.cookId ? loadedCook.cook : null;

  if (currentUserId !== undefined && trackedUserId !== currentUserId) {
    const previousUserId = trackedUserId;
    setTrackedUserId(currentUserId);
    if (previousUserId === undefined) {
      const stored = readStoredHandoff();
      if (stored && handoffVisibleTo(stored.userId, currentUserId) && handoffMatchesCart(stored.cookId, cart.cookId)) {
        setHandoff(stored);
      } else if (stored) clearStoredHandoff();
    } else if (shouldForgetCustomerDraft(previousUserId, currentUserId)) {
      setNote("");
      setHandoff(null);
      setNotice(null);
      setErrorCode(null);
      setPriceChanges([]);
      setUnavailableIds([]);
      setAccepted(null);
      clearStoredHandoff();
    }
  }

  const overrides = accepted && accepted.lineKey === lineKey(cart.lines) ? accepted.prices : {};
  const priced = priceCartLines(cart.lines, overrides);
  const subtotalCents = foodSubtotalCents(priced);
  const blockingUnavailable = unavailableIds.filter((dishId) => cart.lines.some((line) => line.dishId === dishId));
  const ordersClosed = areOrdersClosed();

  useEffect(() => {
    if (!handoff) return;
    if (handoffMatchesCart(handoff.cookId, cart.cookId)) return;
    forgetHandoff();
  }, [cart.cookId, handoff]);

  useEffect(() => {
    if (!ready || !cart.cookId || tracked.current) return;
    tracked.current = true;
    captureCheckoutEvent({
      name: "checkout_started",
      properties: { locale, cookId: cart.cookId, lineCount: cart.lines.length, totalCents: subtotalCents },
    });
  }, [cart.cookId, cart.lines.length, locale, ready, subtotalCents]);

  useEffect(() => {
    if (!cart.cookId) return;
    let cancelled = false;
    const cookId = cart.cookId;
    void getPublicCatalogueAdapter()
      .getCook(cookId)
      .then((next) => {
        if (!cancelled) setLoadedCook({ cookId, cook: next });
      });
    return () => {
      cancelled = true;
    };
  }, [cart.cookId]);

  function forgetHandoff() {
    setHandoff(null);
    clearStoredHandoff();
  }

  function startNewRequest() {
    clear();
    setNote("");
    setNotice(null);
    setErrorCode(null);
    setPriceChanges([]);
    setUnavailableIds([]);
    setAccepted(null);
    forgetHandoff();
  }

  async function acceptPrices() {
    const cookId = cart.cookId;
    const lines = [...cart.lines];
    const adapter = getPublicCatalogueAdapter();
    const dishes = await Promise.all(priceChanges.map((change) => adapter.getDish(change.dishId)));
    priceChanges.forEach((change, index) => {
      const line = lines.find((item) => item.dishId === change.dishId);
      const dish = dishes[index];
      if (!line || !dish || !cookId || dish.cookId !== cookId || !dish.available) return;
      if (dish.priceCents !== change.currentUnitPriceCents) return;
      removeDish(line.dishId);
      addDish(dish, line.quantity);
    });
    setAccepted({
      lineKey: lineKey(lines),
      prices: Object.fromEntries(priceChanges.map((change) => [change.dishId, change.currentUnitPriceCents])),
    });
    setPriceChanges([]);
    setErrorCode(null);
    setNotice(copy.pricesUpdated ?? null);
  }

  async function signIn() {
    setErrorCode(null);
    try {
      await signInWithGoogle(RETURN_PATH);
    } catch (caught) {
      setErrorCode(caught instanceof AuthNotConfiguredError ? "notConfigured" : "unauthenticated");
    }
  }

  async function sendLink(event: { preventDefault(): void }) {
    event.preventDefault();
    setErrorCode(null);
    setSendingLink(true);
    try {
      await signInWithEmail(email, RETURN_PATH, encodeCartForLink(cart));
      setLinkSent(true);
    } catch (caught) {
      if (caught instanceof AuthNotConfiguredError) setErrorCode("notConfigured");
      else if (caught instanceof EmailSignInError) setErrorCode(caught.code);
      else setErrorCode("emailFailed");
    } finally {
      setSendingLink(false);
    }
  }

  async function submit() {
    if (areOrdersClosed()) {
      setErrorCode("orders_closed");
      return;
    }
    if (submitLock.current || state.status !== "authenticated" || !cart.cookId || priceChanges.length > 0) return;
    if (blockingUnavailable.length > 0) return;
    const body = buildFoodRequestBody({ locale, note, priced });
    const parsed = parseFoodRequestBody(body);
    if (!parsed) {
      setErrorCode("validation");
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setErrorCode("offline");
      return;
    }
    const popup = window.open("about:blank", "_blank");
    submitLock.current = true;
    setSubmitting(true);
    setErrorCode(null);
    setNotice(null);
    const fingerprint = requestFingerprint({
      locale: parsed.locale,
      note: parsed.note ?? "",
      lines: parsed.lines,
    });
    const idempotencyKey = idempotencyKeyFor(fingerprint);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "idempotency-key": idempotencyKey,
        },
        body: JSON.stringify(parsed),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) {
        popup?.close();
        setErrorCode("unauthenticated");
        return;
      }
      if (isFoodRequestResponse(payload) && response.status === 201) {
        const link = parseWhatsAppHandoff(payload.whatsappUrl);
        if (!link) {
          popup?.close();
          setErrorCode("invalidLink");
          return;
        }
        const userId = state.user?.id;
        if (!userId) {
          popup?.close();
          setErrorCode("unauthenticated");
          return;
        }
        if (popup && !popup.closed) {
          popup.location.replace(link.url);
          captureCheckoutEvent({
            name: "whatsapp_handoff_opened",
            properties: { requestId: payload.requestId, cookId: payload.cookId },
          });
        }
        const nextHandoff: StoredHandoff = {
          requestId: payload.requestId,
          cookId: payload.cookId,
          whatsappUrl: link.url,
          message: link.message,
          userId,
        };
        consumeIdempotencyKey();
        writeStoredHandoff(nextHandoff);
        setHandoff(nextHandoff);
        setNote("");
        clear();
        return;
      }
      popup?.close();
      const failure = parseCheckoutFailure(payload);
      if (!failure) {
        setErrorCode(response.status >= 500 ? "persistence_unavailable" : "validation");
        return;
      }
      setErrorCode(failure.code);
      setUnavailableIds(failure.code === "unavailable" ? failure.dishIds : []);
      setPriceChanges(failure.code === "price_changed" ? failure.priceChanges : []);
    } catch {
      popup?.close();
      setErrorCode(typeof navigator !== "undefined" && navigator.onLine === false ? "offline" : "network");
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  if (!ready) return null;

  const errorText =
    errorCode === "notConfigured"
      ? (authCopy.notConfigured ?? "")
      : errorCode === "invalid_email"
        ? authCopy.emailInvalid
        : errorCode === "not_authorized"
          ? authCopy.emailNotAuthorized
          : errorCode === "rate_limited"
            ? authCopy.emailRateLimited
            : errorCode === "failed" || errorCode === "emailFailed"
              ? authCopy.emailFailed
      : errorCode
        ? (copy[errorCode] ?? copy.validation ?? "")
        : null;

  return (
    <div className="flex flex-col gap-4" aria-busy={submitting}>
      <h1 className="text-2xl font-medium">{copy.title}</h1>
      <p className="text-sm text-muted-foreground">{copy.notOrder}</p>
      {cart.lines.length === 0 && !handoff ? <p>{copy.empty}</p> : null}
      {cart.lines.length > 0 ? (
        <>
          <section className="flex flex-col gap-1 text-sm">
            <p className="font-medium">{cook?.displayName ?? cart.cookId}</p>
            {cook ? (
              <p>
                {cook.neighborhood}, {cook.city}
              </p>
            ) : null}
            <p className="text-muted-foreground">{copy.minimum}</p>
            <p className="text-muted-foreground">{copy.fulfilment}</p>
          </section>
          <ul className="flex flex-col gap-2">
            {priced.map((item) => (
              <li key={item.line.dishId} className="flex items-start justify-between gap-3 text-sm">
                <span>
                  {text(item.line.name, locale)} · {copy.portions}: {item.line.quantity}
                </span>
                <span className="text-right">
                  <Price cents={item.unitPriceCents} locale={locale} />
                  {" · "}
                  <Price cents={item.lineTotalCents} locale={locale} />
                </span>
              </li>
            ))}
          </ul>
          <p className="flex items-center justify-between font-medium">
            <span>{copy.subtotal}</span>
            <Price cents={subtotalCents} locale={locale} />
          </p>
          <label className="flex flex-col gap-2 text-sm">
            {copy.noteLabel}
            <textarea
              value={note}
              maxLength={MAX_REQUEST_NOTE_LENGTH}
              className="min-h-24 w-full rounded-lg border px-2.5 py-2"
              onChange={(event) => setNote(event.target.value.slice(0, MAX_REQUEST_NOTE_LENGTH))}
            />
          </label>
          {state.status === "loading" ? <p className="text-sm">{copy.authLoading}</p> : null}
          {ordersClosed ? <p className="text-sm">{copy.ordersClosedHint}</p> : null}
          {!ordersClosed && state.status === "anonymous" ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm">{copy.signInPrompt}</p>
              {linkSent ? (
                <p className="text-sm" role="status">
                  {authCopy.linkSent}
                </p>
              ) : (
                <form className="flex flex-col gap-2" onSubmit={(event) => void sendLink(event)}>
                  <label className="flex flex-col gap-2 text-sm">
                    {authCopy.emailLabel}
                    <span className="text-muted-foreground">{authCopy.sameEmail}</span>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      className="min-h-tap w-full rounded-lg border px-2.5"
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </label>
                  <Button type="submit" className="min-h-tap" disabled={sendingLink}>
                    {sendingLink ? authCopy.sendingLink : authCopy.sendLink}
                  </Button>
                </form>
              )}
              <Button type="button" className="min-h-tap" onClick={() => void signIn()}>
                {authCopy.signIn}
              </Button>
            </div>
          ) : null}
          {!ordersClosed && state.status === "authenticated" && priceChanges.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm">{copy.priceHint}</p>
              <ul className="flex flex-col gap-1 text-sm">
                {priceChanges.map((change) => {
                  const line = cart.lines.find((item) => item.dishId === change.dishId);
                  return (
                    <li key={change.dishId}>
                      {line ? text(line.name, locale) : change.dishId}: {copy.wasPrice}{" "}
                      <Price cents={change.expectedUnitPriceCents} locale={locale} /> {copy.nowPrice}{" "}
                      <Price cents={change.currentUnitPriceCents} locale={locale} />
                    </li>
                  );
                })}
              </ul>
              <Button type="button" className="min-h-tap" onClick={() => void acceptPrices()}>
                {copy.acceptPrices}
              </Button>
            </div>
          ) : null}
          {!ordersClosed && state.status === "authenticated" && priceChanges.length === 0 ? (
            <Button
              type="button"
              className="min-h-tap"
              disabled={submitting || blockingUnavailable.length > 0}
              onClick={() => void submit()}
            >
              {submitting ? copy.sending : copy.submit}
            </Button>
          ) : null}
          {blockingUnavailable.length > 0 ? (
            <div className="flex flex-col gap-1 text-sm">
              <p>{copy.unavailableHint}</p>
              <ul>
                {blockingUnavailable.map((dishId) => {
                  const line = cart.lines.find((item) => item.dishId === dishId);
                  return <li key={dishId}>{line ? text(line.name, locale) : dishId}</li>;
                })}
              </ul>
            </div>
          ) : null}
        </>
      ) : null}
      {notice ? <p className="text-sm">{notice}</p> : null}
      {errorText ? (
        <p className="text-sm text-destructive" role="alert">
          {errorText}
        </p>
      ) : null}
      {handoff &&
      handoffVisibleTo(handoff.userId, state.user?.id ?? null) &&
      handoffMatchesCart(handoff.cookId, cart.cookId) ? (
        <HandoffPanel
          locale={locale}
          requestId={handoff.requestId}
          cookId={handoff.cookId}
          whatsappUrl={handoff.whatsappUrl}
          message={handoff.message}
          onStartNew={startNewRequest}
        />
      ) : null}
    </div>
  );
}
