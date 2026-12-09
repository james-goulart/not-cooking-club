"use client";

import { useState } from "react";
import { cn } from "cn";

const ratios = {
  square: "aspect-square",
  portrait: "aspect-[3/4]",
  landscape: "aspect-[4/3]",
} as const;

export interface ImageFrameProps {
  src: string | null;
  fallbackSrc?: string | null;
  alt: string;
  fallbackLabel: string;
  ratio?: keyof typeof ratios;
  className?: string;
  objectFit?: "cover" | "contain";
  objectPosition?: string;
  priority?: boolean;
}

export function ImageFrame({
  src,
  fallbackSrc,
  alt,
  fallbackLabel,
  ratio = "landscape",
  className,
  objectFit = "cover",
  objectPosition = "center",
  priority = false,
}: ImageFrameProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [current, setCurrent] = useState(src);
  const showImage = Boolean(current) && !failed;

  return (
    <div className={cn("relative overflow-hidden bg-secondary", ratios[ratio], className)}>
      {showImage && src ? (
        <>
          {/* Storage hosts are not known here, and next.config is outside this workstream. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current ?? undefined}
            alt={alt}
            width={400}
            height={520}
            decoding="async"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "low"}
            className={cn(
              "absolute inset-0 size-full",
              objectFit === "contain" ? "object-contain" : "object-cover",
              loaded ? "opacity-100" : "opacity-0",
            )}
            style={{ objectPosition: objectPosition || "center" }}
            ref={(el) => {
              if (el?.complete && el.naturalWidth > 0) setLoaded(true);
            }}
            onLoad={() => setLoaded(true)}
            onError={() => {
              if (fallbackSrc && current !== fallbackSrc) {
                setCurrent(fallbackSrc);
                return;
              }
              setFailed(true);
            }}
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
