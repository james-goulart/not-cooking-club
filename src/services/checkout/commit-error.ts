import type { CheckoutErrorBody, CheckoutErrorCode } from "@/domain";

export class CheckoutCommitError extends Error {
  readonly code: CheckoutErrorCode;
  readonly details?: Pick<CheckoutErrorBody, "dishIds" | "priceChanges">;

  constructor(
    code: CheckoutErrorCode,
    message: string,
    details?: Pick<CheckoutErrorBody, "dishIds" | "priceChanges">,
  ) {
    super(message);
    this.name = "CheckoutCommitError";
    this.code = code;
    this.details = details;
  }
}
