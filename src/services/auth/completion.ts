export const AUTH_COMPLETED_STORAGE_KEY = "ntec.auth.completedUserId";

export function nextAuthCompletion(
  storedUserId: string | null,
  userId: string | null,
): { capture: boolean; storedUserId: string | null } {
  if (!userId) return { capture: false, storedUserId: null };
  if (storedUserId === userId) return { capture: false, storedUserId };
  return { capture: true, storedUserId: userId };
}
