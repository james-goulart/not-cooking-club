"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLocale } from "@/features/i18n";
import { shellMessages } from "@/features/shell/i18n";
import {
  areOrdersClosed,
  dismissOrdersClosedNotice,
  isOrdersClosedNoticeOpen,
  subscribeOrdersClosedNotice,
} from "@/lib/orders-closed";

export function OrdersClosedNotice() {
  const { locale } = useLocale();
  const copy = shellMessages[locale];
  const open = useSyncExternalStore(subscribeOrdersClosedNotice, isOrdersClosedNoticeOpen, () => false);

  function acknowledge() {
    dismissOrdersClosedNotice();
  }

  if (!areOrdersClosed()) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) acknowledge();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{copy.ordersClosedTitle}</DialogTitle>
          <DialogDescription>{copy.ordersClosedBody}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" className="min-h-tap" onClick={acknowledge}>
            {copy.ordersClosedAck}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
