import type { User } from "@supabase/supabase-js";
import type { AuthUser } from "@/domain";

export function toAuthUser(user: User): AuthUser | null {
  if (!user.email) return null;
  const metadata = user.user_metadata ?? {};
  const fullName = metadata.full_name;
  const name = metadata.name;
  const avatar = metadata.avatar_url;
  return {
    id: user.id,
    email: user.email,
    displayName: typeof fullName === "string" ? fullName : typeof name === "string" ? name : null,
    avatarUrl: typeof avatar === "string" ? avatar : null,
  };
}
