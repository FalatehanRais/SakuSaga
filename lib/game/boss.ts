import type { Boss, Localized } from "@/lib/types/finance";

export interface BossInput {
  name: Localized;
  monthlyBudget: number;
  daysInMonth: number;
  goodDays: number;
  daysLeft: number;
  rewardXp?: number;
  rewardGold?: number;
}

/**
 * The monthly boss has HP equal to the budget. Every "good day" (spending at
 * or below the daily allowance) deals one day's worth of damage. Overspending
 * deals no damage, so the boss survives into the next day.
 */
export function computeBossState(input: BossInput): Boss {
  const daysInMonth = Math.max(1, input.daysInMonth);
  const dailyBudget = input.monthlyBudget / daysInMonth;
  const damage = Math.round(
    dailyBudget * Math.min(daysInMonth, Math.max(0, input.goodDays)),
  );

  return {
    name: input.name,
    maxHp: input.monthlyBudget,
    hp: Math.max(0, input.monthlyBudget - damage),
    daysLeft: input.daysLeft,
    rewardXp: input.rewardXp ?? 500,
    rewardGold: input.rewardGold ?? 150,
  };
}

export function bossHpPercent(boss: Boss): number {
  if (boss.maxHp <= 0) return 0;
  return Math.max(0, Math.round((boss.hp / boss.maxHp) * 100));
}

export function bossDamagePercent(boss: Boss): number {
  return 100 - bossHpPercent(boss);
}

export function isBossEnraged(boss: Boss): boolean {
  return boss.hp <= boss.maxHp * 0.2;
}
