const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EXISTING_ACCOUNT = new Set(["email_exists", "user_already_exists"]);

export function canonicalSignInEmail(value: string): string | null {
  const email = value.trim().toLowerCase();
  return EMAIL.test(email) ? email : null;
}

export function retryEmailSignInForExistingAccount(code: string | undefined, attempt: number): boolean {
  return attempt === 0 && Boolean(code && EXISTING_ACCOUNT.has(code));
}
