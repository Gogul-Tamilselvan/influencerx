import { createBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/env";

export function createClient() {
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_PUBLIC_KEY) {
    throw new Error("Supabase public env vars are required.");
  }
  return createBrowserClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_PUBLIC_KEY);
}
