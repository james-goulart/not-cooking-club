"use client";

import { useState } from "react";
import { MAX_LINE_QUANTITY } from "@/domain";
import { Button } from "@/components/ui/button";
import { clampQuantity } from "@/components/quantity";

export interface QuantitySelectorProps {
  value: number;
  onChange: (quantity: number) => void;
  min?: number;
  max?: number;
  decreaseLabel: string;
  increaseLabel: string;
  inputLabel: string;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = MAX_LINE_QUANTITY,
  decreaseLabel,
  increaseLabel,
  inputLabel,
}: QuantitySelectorProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? String(value);

  function commit(next: string) {
    const parsed = Number(next);
    onChange(clampQuantity(Number.isFinite(parsed) ? parsed : min, min, max));
    setDraft(null);
  }

  return (
    <div className="inline-flex max-w-full items-center border border-border bg-card">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={decreaseLabel}
        disabled={value <= min}
        onClick={() => onChange(clampQuantity(value - 1, min, max))}
      >
        −
      </Button>
      <input
        className="h-tap w-14 bg-transparent text-center text-base tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring"
        inputMode="numeric"
        aria-label={inputLabel}
        value={shown}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => commit(shown)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={() => onChange(clampQuantity(value + 1, min, max))}
      >
        +
      </Button>
    </div>
  );
}
