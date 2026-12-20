import { NextResponse } from "next/server";

import { isDemoMode } from "@/lib/demo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Tables filtered by user_id. */
const USER_TABLES = [
  "categories",
  "transactions",
  "budgets",
  "goals",
  "goal_contributions",
  "debts",
  "recurring_rules",
  "user_quests",
  "user_achievements",
  "boss_battles",
  "xp_events",
  "companion_items",
  "companions",
] as const;

/** Tables whose primary key is the user id. */
const ID_TABLES = ["profiles"] as const;

export async function GET() {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return NextResponse.json({ error: "demo" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const data: Record<string, unknown> = {};

  const results = await Promise.all([
    ...ID_TABLES.map(async (table) => {
      const { data: rows } = await supabase
        .from(table)
        .select("*")
        .eq("id", user.id);
      return [table, rows ?? []] as const;
    }),
    ...USER_TABLES.map(async (table) => {
      const { data: rows } = await supabase
        .from(table)
        .select("*")
        .eq("user_id", user.id);
      return [table, rows ?? []] as const;
    }),
  ]);

  for (const [table, rows] of results) {
    data[table] = rows;
  }

  const stamp = new Date().toISOString().slice(0, 10);
  const body = JSON.stringify(
    { exportedAt: new Date().toISOString(), user: { id: user.id }, data },
    null,
    2,
  );

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="sakusaga-export-${stamp}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
