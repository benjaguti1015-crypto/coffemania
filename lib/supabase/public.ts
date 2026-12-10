import { createClient } from "@supabase/supabase-js";

/** Cliente anónimo sin cookies, para leer el catálogo público desde el servidor. */
export function createPublicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
