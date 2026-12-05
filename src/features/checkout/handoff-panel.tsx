"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { captureCheckoutEvent } from "@/features/checkout/capture";
import { checkoutMessages } from "@/features/checkout/i18n";
import type { Locale } from "@/domain";

export function HandoffPanel({
  locale,
  requestId,
  cookId,
  whatsappUrl,
  message,
  onStartNew,
}: {
  locale: Locale;
  requestId: string;
  cookId: string;
  whatsappUrl: string;
  message: string;
  onStartNew: () => void;
}) {
  const copy = checkoutMessages[locale];
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  function trackOpen() {
    captureCheckoutEvent({
      name: "whatsapp_handoff_opened",
      properties: { requestId, cookId },
    });
  }

  async function copyMessage() {
    setCopied(false);
    setCopyFailed(false);
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      setCopyFailed(true);
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl border p-4" aria-live="polite">
      <p className="text-sm">{copy.notOrder}</p>
      <p className="text-sm">
        {copy.reference}: <span className="font-medium">{requestId}</span>
      </p>
      <p className="text-sm text-muted-foreground">{copy.pressSend}</p>
      <a
        className="inline-flex min-h-tap items-center font-medium underline-offset-4 hover:underline"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={trackOpen}
      >
        {copy.openWhatsapp}
      </a>
      <a
        className="inline-flex min-h-tap items-center text-sm underline-offset-4 hover:underline"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={trackOpen}
      >
        {copy.openAgain}
      </a>
      <div className="flex flex-col gap-2">
        <span className="text-sm">{copy.messageLabel}</span>
        {message ? (
          <textarea readOnly className="min-h-32 w-full rounded-lg border bg-transparent px-2.5 py-2 text-sm" value={message} />
        ) : (
          <p className="text-sm text-muted-foreground">{copy.messageMissing}</p>
        )}
        <Button type="button" variant="outline" className="min-h-tap" disabled={!message} onClick={() => void copyMessage()}>
          {copy.copyMessage}
        </Button>
        {copied ? <p className="text-sm">{copy.copied}</p> : null}
        {copyFailed ? <p className="text-sm text-destructive">{copy.copyFailed}</p> : null}
      </div>
      <Button type="button" variant="ghost" className="min-h-tap" onClick={onStartNew}>
        {copy.startNew}
      </Button>
    </section>
  );
}
