import type { ReactNode } from "react";
import { cn } from "cn";

export interface FeedbackProps {
  tone?: "info" | "success" | "warning" | "error";
  title: string;
  children?: ReactNode;
}

const tones = {
  info: "border-foreground",
  success: "border-primary",
  warning: "border-foreground",
  error: "border-destructive",
} as const;

export function Feedback({ tone = "info", title, children }: FeedbackProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("border-l-2 bg-card px-4 py-3", tones[tone])}
    >
      <p className="text-sm font-medium">{title}</p>
      {children ? <div className="mt-1 text-sm text-muted-foreground">{children}</div> : null}
    </div>
  );
}
