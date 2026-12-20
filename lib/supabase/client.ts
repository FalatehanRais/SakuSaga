import { createBrowserClient } from "@supabase/ssr";

import {
  requireSupabaseConfig,
  supabaseAnonKey,
  supabaseUrl,
} from "./config";

export function createClient() {
  requireSupabaseConfig();
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
