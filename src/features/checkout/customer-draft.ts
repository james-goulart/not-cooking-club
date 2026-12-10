export function shouldForgetCustomerDraft(previousUserId: string | null, nextUserId: string | null): boolean {
  return previousUserId !== null && previousUserId !== nextUserId;
}

export function handoffVisibleTo(storedUserId: string | null, currentUserId: string | null): boolean {
  return storedUserId !== null && storedUserId === currentUserId;
}

export function handoffMatchesCart(handoffCookId: string, cartCookId: string | null): boolean {
  return cartCookId === null || handoffCookId === cartCookId;
}
