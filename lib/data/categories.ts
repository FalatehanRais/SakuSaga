import { categories as demoCategories } from "@/lib/data/mock";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type {
  Category,
  CategoryIcon,
  TransactionType,
} from "@/lib/types/finance";

interface CategoryRow {
  id: string;
  name: string;
  name_en: string | null;
  icon: string;
  color: string;
  type: string;
}

const ICON_NAMES: readonly CategoryIcon[] = [
  "utensils",
  "home",
  "transport",
  "gamepad",
  "heart",
  "briefcase",
  "graduation",
  "shopping",
  "zap",
  "piggy-bank",
];

function toIcon(value: string): CategoryIcon {
  return ICON_NAMES.includes(value as CategoryIcon)
    ? (value as CategoryIcon)
    : "shopping";
}

function toType(value: string): TransactionType {
  return value === "income" ? "income" : "expense";
}

/** Categories owned by the signed-in user (RLS scoped). */
export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured || (await isDemoMode())) {
    return demoCategories;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, name, name_en, icon, color, type")
    .order("created_at", { ascending: true });

  const rows = (data ?? []) as CategoryRow[];

  return rows.map((row) => ({
    id: row.id,
    name: { id: row.name, en: row.name_en ?? row.name },
    icon: toIcon(row.icon),
    color: row.color,
    type: toType(row.type),
  }));
}
