/**
 * XP curve: level 1 -> 2 costs 100 XP, then each level costs 50 XP more.
 * Keeping this pure makes it easy to unit test and reuse on the server.
 */
export function xpToNextLevel(level: number): number {
  return 100 + (level - 1) * 50;
}

export interface XpProgress {
  level: number;
  current: number;
  required: number;
  percent: number;
  total: number;
}

export function getXpProgress(totalXp: number): XpProgress {
  let level = 1;
  let remaining = Math.max(0, Math.floor(totalXp));

  while (remaining >= xpToNextLevel(level)) {
    remaining -= xpToNextLevel(level);
    level += 1;
  }

  const required = xpToNextLevel(level);

  return {
    level,
    current: remaining,
    required,
    percent: Math.round((remaining / required) * 100),
    total: Math.max(0, Math.floor(totalXp)),
  };
}

const TITLE_LEVELS = [1, 5, 10, 20, 30] as const;

/**
 * Pick the rank title for a level. `titles` must be ordered from lowest to
 * highest rank and is expected to match TITLE_LEVELS in length.
 */
export function getPlayerTitle(
  level: number,
  titles: readonly string[],
): string {
  let index = 0;
  for (const [position, minLevel] of TITLE_LEVELS.entries()) {
    if (level >= minLevel) index = position;
  }

  return titles[index] ?? titles[0] ?? "";
}

export const XP_REWARDS = {
  logTransaction: 10,
  logThreeInDay: 15,
  stayUnderDailyBudget: 25,
  completeDailyQuest: 30,
  completeWeeklyQuest: 80,
  defeatMonthlyBoss: 500,
} as const;

export const GOLD_REWARDS = {
  logTransaction: 2,
  logThreeInDay: 5,
  stayUnderDailyBudget: 8,
  completeDailyQuest: 10,
  completeWeeklyQuest: 25,
  defeatMonthlyBoss: 150,
} as const;
