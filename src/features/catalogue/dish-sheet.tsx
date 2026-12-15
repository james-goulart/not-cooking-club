"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";

/** Pop-up for a dish over the catalogue or a cook page (Lovable layout). */
export function DishSheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <DialogPrimitive.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-bar/40" />
        <DialogPrimitive.Popup className="fixed right-0 bottom-0 left-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-2xl bg-card p-5 pt-14 text-card-foreground outline-none md:top-1/2 md:bottom-auto md:left-1/2 md:w-[min(100%-4rem,960px)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:p-8 md:pt-16">
          <DialogPrimitive.Title className="sr-only">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Close
            aria-label="Close"
            className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-background"
          >
            <X size={20} aria-hidden="true" />
          </DialogPrimitive.Close>
          {children}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/**
 * Keeps the open dish in the address bar (/dishes/:id) so the link can be shared,
 * and closes the pop-up on the browser Back button.
 */
export function useDishSheet() {
  const [openId, setOpenId] = useState<string | null>(null);
  const origin = useRef<string | null>(null);

  useEffect(() => {
    const onPop = () => {
      if (
        origin.current &&
        window.location.pathname + window.location.search === origin.current
      ) {
        origin.current = null;
        setOpenId(null);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const open = useCallback((dishId: string) => {
    if (!origin.current) {
      origin.current = window.location.pathname + window.location.search;
      window.history.pushState({ dishSheet: true }, "", `/dishes/${dishId}`);
    } else {
      window.history.replaceState({ dishSheet: true }, "", `/dishes/${dishId}`);
    }
    setOpenId(dishId);
  }, []);

  const close = useCallback(() => {
    if (origin.current) {
      window.history.back();
    } else {
      setOpenId(null);
    }
  }, []);

  return { openId, open, close };
}
