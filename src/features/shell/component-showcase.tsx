"use client";

import { useState } from "react";
import { EmptyState, ErrorState, Feedback, Field, fieldDescribedBy, ImageFrame, QuantitySelector } from "@/components";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/skeleton";

export function ComponentShowcase() {
  const [quantity, setQuantity] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [retried, setRetried] = useState(false);
  const noteId = "showcase-note";

  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">Development</p>
        <h1 className="text-3xl font-medium">Component showcase</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          Local gallery for shared controls. This route is not available in a production build.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-medium">Buttons</h2>
        <div className="flex flex-wrap gap-2">
          <Button type="button">Primary</Button>
          <Button type="button" variant="outline">Outline</Button>
          <Button type="button" variant="secondary">Secondary</Button>
          <Button type="button" variant="destructive">Destructive</Button>
          <Button type="button" disabled>Disabled</Button>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-medium">Field</h2>
        <Field label="Note for the cook" htmlFor={noteId} hint="Optional. 500 characters." error="This note is too long.">
          <Input
            id={noteId}
            aria-invalid="true"
            aria-describedby={fieldDescribedBy(noteId, { hint: "set", error: "set" })}
            defaultValue="Too much salt"
          />
        </Field>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-medium">Quantity</h2>
        <QuantitySelector
          value={quantity}
          onChange={setQuantity}
          decreaseLabel="Decrease quantity"
          increaseLabel="Increase quantity"
          inputLabel="Quantity"
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-medium">Badges and feedback</h2>
        <div className="flex flex-wrap gap-2">
          <Badge>Available</Badge>
          <Badge variant="secondary">Unavailable</Badge>
          <Badge variant="outline">Lisbon</Badge>
        </div>
        <Feedback tone="info" title="A request is not a confirmed order." />
        <Feedback tone="error" title="This dish is no longer available." />
        {retried ? <Feedback tone="success" title="Retry noted in this gallery only." /> : null}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-medium">Empty, error, and loading</h2>
        <EmptyState title="The basket is empty" description="Choose a cook and add a dish." />
        <ErrorState
          title="The catalogue could not be loaded"
          description="Nothing was charged and no message was sent."
          retryLabel="Try again"
          onRetry={() => setRetried(true)}
        />
        <div className="flex flex-col gap-2" aria-hidden="true">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="aspect-[4/3] w-full max-w-sm" />
        </div>
      </section>

      <section className="flex max-w-sm flex-col gap-3">
        <h2 className="text-xl font-medium">Photographs</h2>
        <ImageFrame src={null} alt="Untitled dish" fallbackLabel="Photograph pending" />
        <ImageFrame src="/dev-missing-photo.jpg" alt="Missing dish photograph" fallbackLabel="Photograph pending" />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-medium">Dialog</h2>
        <Button type="button" variant="outline" onClick={() => setDialogOpen(true)}>
          Replace cook
        </Button>
        <ConfirmDialog
          open={dialogOpen}
          title="Replace the cook in your basket?"
          description="A basket holds one cook. Confirming clears the current dishes."
          confirmLabel="Replace"
          cancelLabel="Keep"
          onConfirm={() => setDialogOpen(false)}
          onCancel={() => setDialogOpen(false)}
        />
      </section>
    </div>
  );
}
