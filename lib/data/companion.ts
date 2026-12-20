import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

/** Item ids already bought by the signed-in user, for the companion shop. */
export async function getOwnedCompanionItems(): Promise<string[]> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return [];
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data } = await supabase.from("companion_items").select("item_id");

  return (data ?? []).map((row) => String(row.item_id));
}
