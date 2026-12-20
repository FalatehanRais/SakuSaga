import {
  Bus,
  Circle,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  Home,
  PiggyBank,
  ShoppingBag,
  Utensils,
  Zap,
  type LucideIcon,
} from "lucide-react";

import type { CategoryIcon as CategoryIconName } from "@/lib/types/finance";

const icons: Record<CategoryIconName, LucideIcon> = {
  utensils: Utensils,
  home: Home,
  transport: Bus,
  gamepad: Gamepad2,
  heart: HeartPulse,
  briefcase: GraduationCap,
  graduation: GraduationCap,
  shopping: ShoppingBag,
  zap: Zap,
  "piggy-bank": PiggyBank,
};

export function CategoryIcon({
  name,
  className,
}: {
  name: CategoryIconName;
  className?: string;
}) {
  const Icon = icons[name] ?? Circle;
  return <Icon className={className} aria-hidden />;
}
