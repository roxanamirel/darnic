import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Acts as the signed-in NGO, so RLS limits it to the NGO's own rows.
export async function userDb() {
  const store = await cookies();
  return createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components can't set cookies; proxy.js refreshes the session instead.
        }
      },
    },
  });
}

// Bypasses RLS: only for public pages and donor actions, always with explicit columns.
export function adminDb() {
  return createClient(url, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
}

// Deduped per request: the /ong layout and its page both call it.
export const requireUser = cache(async () => {
  const db = await userDb();
  const { data } = await db.auth.getClaims();
  if (!data?.claims) redirect("/");
  return { db, userId: data.claims.sub, email: data.claims.email };
});
