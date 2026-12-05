"use client";

import { useState, useSyncExternalStore } from "react";
import { cn } from "cn";

const ratios = {
  square: "aspect-square",
  portrait: "aspect-[3/4]",
  landscape: "aspect-[4/3]",
} as const;

export interface ImageFrameProps {
  src: string | null;
  alt: string;
  fallbackLabel: string;
  ratio?: keyof typeof ratios;
  className?: string;
}

export function ImageFrame({ src, alt, fallbackLabel, ratio = "landscape", className }: ImageFrameProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const showImage = mounted && Boolean(src) && !failed;

  return (
    <div className={cn("relative overflow-hidden bg-secondary", ratios[ratio], className)}>
      {showImage && src ? (
        <>
          {/* Storage hosts are not known here, and next.config is outside this workstream. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className={cn("h-full w-full object-cover", loaded ? "opacity-100" : "opacity-0")}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
          {loaded ? null : <div className="absolute inset-0 animate-pulse bg-muted" aria-hidden="true" />}
        </>
      ) : (
        <div
          className="flex h-full items-center justify-center p-4 text-center text-xs tracking-[0.14em] text-muted-foreground uppercase"
          role="img"
          aria-label={`${fallbackLabel}. ${alt}`}
        >
          {fallbackLabel}
        </div>
      )}
    </div>
  );
}
