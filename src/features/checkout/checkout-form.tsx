"use client";

import { useEffect, useRef, useState } from "react";
import type { CheckoutErrorCode, CreateFoodRequestResponse } from "@/domain";
import { MAX_REQUEST_NOTE_LENGTH } from "@/domain";
import { Price } from "@/components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { analytics } from "@/features/analytics";
import { AuthNotConfiguredError } from "@/domain";
import { authMessages } from "@/features/auth/i18n";
import { useAuth } from "@/features/auth";
import { cartTotalCents } from "@/features/cart/plan";
import { useCart } from "@/features/cart";
import { checkoutMessages } from "@/features/checkout/i18n";
import { useLocale } from "@/features/i18n";

function isResponse(value: unknown): value is CreateFoodRequestResponse {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<CreateFoodRequestResponse>;
  return record.status === "submitted" && typeof record.whatsappUrl === "string" && typeof record.requestId === "string";
}

function errorCode(value: unknown): CheckoutErrorCode | null {
  if (!value || typeof value !== "object" || !("error" in value)) return null;
  const error = (value as { error?: { code?: string } }).error;
  if (!error?.code) return null;
  if (error.code in checkoutMessages.en) return error.code as CheckoutErrorCode;
  return null;
}

export function CheckoutForm() {
  const { locale } = useLocale();
  const { state, signInWithGoogle } = useAuth();
  const { cart, ready, clear } = useCart();
  const copy = checkoutMessages[locale];
  const authCopy = authMessages[locale];
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [handoff, setHandoff] = useState<{ requestId: string; cookId: string; whatsappUrl: string } | null>(null);
  const tracked = useRef(false);
  const totalCents = cartTotalCents(cart);

  useEffect(() => {
    if (!ready || !cart.cookId || tracked.current) return;
    tracked.current = true;
    analytics.capture({
      name: "checkout_started",
      properties: { locale, cookId: cart.cookId, lineCount: cart.lines.length, totalCents },
    });
  }, [cart.cookId, cart.lines.length, locale, ready, totalCents]);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          locale,
          note,
          lines: cart.lines.map((line) => ({
            dishId: line.dishId,
            quantity: line.quantity,
            expectedUnitPriceCents: line.unitPriceCents,
          })),
        }),
      });
      const body: unknown = await response.json();
      if (isResponse(body)) {
        setHandoff({ requestId: body.requestId, cookId: body.cookId, whatsappUrl: body.whatsappUrl });
        clear();
        return;
      }
      const code = errorCode(body);
      setError(code ? (copy[code] ?? copy.validation ?? "") : (copy.validation ?? ""));
    } catch {
      setError(copy.persistence_unavailable ?? "");
    } finally {
      setSubmitting(false);
    }
  }

  async function signIn() {
    try {
      await signInWithGoogle("/checkout");
    } catch (caught) {
      setError(caught instanceof AuthNotConfiguredError ? (authCopy.notConfigured ?? "") : (copy.unauthenticated ?? ""));
    }
  }

  if (!ready) return null;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-medium">{copy.title}</h1>
      <p className="text-sm text-muted-foreground">{copy.notOrder}</p>
      {cart.lines.length === 0 && !handoff ? <p>{copy.empty}</p> : null}
      {cart.lines.length > 0 ? (
        <>
          <p className="font-medium">
            <Price cents={totalCents} locale={locale} />
          </p>
          <label className="flex flex-col gap-2 text-sm">
            {copy.noteLabel}
            <Input
              value={note}
              maxLength={MAX_REQUEST_NOTE_LENGTH}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          {state.status === "authenticated" ? (
            <Button type="button" className="min-h-tap" disabled={submitting} onClick={() => void submit()}>
              {submitting ? copy.sending : copy.submit}
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-sm">{copy.signInPrompt}</p>
              <Button type="button" className="min-h-tap" disabled={state.status === "loading"} onClick={() => void signIn()}>
                {authCopy.signIn}
              </Button>
            </div>
          )}
        </>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {handoff ? (
        <a
          className="inline-flex min-h-tap items-center font-medium underline-offset-4 hover:underline"
          href={handoff.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            analytics.capture({
              name: "whatsapp_handoff_opened",
              properties: { requestId: handoff.requestId, cookId: handoff.cookId },
            })
          }
        >
          {copy.openWhatsapp}
        </a>
      ) : null}
    </div>
  );
}
