import { cache } from "react";

import {
  companion as demoCompanion,
  player as demoPlayer,
} from "@/lib/data/mock";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type { Companion, Player } from "@/lib/types/finance";

export interface Viewer {
  player: Player;
  companion: Companion;
  email: string | null;
  authenticated: boolean;
  /** True while the app runs on mock data (Supabase env missing). */
  demo: boolean;
}

interface ProfileRow {
  display_name: string | null;
  total_xp: number | null;
  gold: number | null;
  streak_count: number | null;
}

interface CompanionRow {
  name: string | null;
  level: number | null;
  mood: number | null;
  energy: number | null;
  bond: number | null;
}

const demoViewer: Viewer = {
  player: demoPlayer,
  companion: demoCompanion,
  email: "arka@sakusaga.app",
  authenticated: false,
  demo: true,
};

function clampPercent(value: number | null | undefined, fallback: number) {
  const number =
    typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return Math.min(100, Math.max(0, Math.round(number)));
}

function toPlayer(row: ProfileRow | null, fallback: Player): Player {
  if (!row) return fallback;

  return {
    name: row.display_name?.trim() || fallback.name,
    totalXp: Math.max(0, row.total_xp ?? 0),
    gold: Math.max(0, row.gold ?? 0),
    streak: Math.max(0, row.streak_count ?? 0),
  };
}

function toCompanion(row: CompanionRow | null, fallback: Companion): Companion {
  if (!row) return fallback;

  return {
    name: row.name?.trim() || fallback.name,
    species: "slime",
    level: Math.max(1, row.level ?? 1),
    mood: clampPercent(row.mood, fallback.mood),
    energy: clampPercent(row.energy, fallback.energy),
    bond: clampPercent(row.bond, fallback.bond),
  };
}

/**
 * Profile + companion for the signed-in user. Cached per request so the
 * layout and pages share a single auth round-trip.
 */
export const getViewer = cache(async (): Promise<Viewer> => {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return demoViewer;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ...demoViewer, email: null, demo: false };
  }

  const [{ data: profileRow }, { data: companionRow }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, total_xp, gold, streak_count")
      .eq("id", user.id)
      .maybeSingle<ProfileRow>(),
    supabase
      .from("companions")
      .select("name, level, mood, energy, bond")
      .eq("user_id", user.id)
      .maybeSingle<CompanionRow>(),
  ]);

  return {
    player: toPlayer(profileRow, demoPlayer),
    companion: toCompanion(companionRow, demoCompanion),
    email: user.email ?? null,
    authenticated: true,
    demo: false,
  };
});
