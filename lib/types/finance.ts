export interface Localized {
  id: string;
  en: string;
}

export type TransactionType = "income" | "expense";

export type CategoryIcon =
  | "utensils"
  | "home"
  | "transport"
  | "gamepad"
  | "heart"
  | "briefcase"
  | "graduation"
  | "shopping"
  | "zap"
  | "piggy-bank";

export interface Category {
  id: string;
  name: Localized;
  icon: CategoryIcon;
  color: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  date: string;
  note: Localized;
  categoryId: string;
  type: TransactionType;
  amount: number;
  /** Debt this transaction pays down, when it came from a debt payment. */
  debtId?: string | null;
}

export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";

export interface RecurringRule {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  frequency: RecurrenceFrequency;
  nextRunOn: string;
  active: boolean;
  category: Category | null;
}

export interface Budget {
  categoryId: string;
  limit: number;
  spent: number;
}

export interface Goal {
  id: string;
  name: Localized;
  target: number;
  saved: number;
  deadline: string | null;
  icon: "shield" | "plane" | "laptop" | "home" | "gift";
  status: "active" | "done";
}

export interface Debt {
  id: string;
  counterparty: string;
  note: Localized;
  direction: "payable" | "receivable";
  amount: number;
  paid: number;
  dueDate: string | null;
  status: "active" | "settled";
  /** Number of ledger transactions created by payments on this debt. */
  paymentCount?: number;
}

export interface Quest {
  id: string;
  title: Localized;
  description: Localized;
  type: "daily" | "weekly";
  current: number;
  target: number;
  rewardXp: number;
  rewardGold: number;
  claimed: boolean;
}

export interface Achievement {
  id: string;
  name: Localized;
  description: Localized;
  icon:
    | "flame"
    | "piggy-bank"
    | "swords"
    | "trophy"
    | "shield"
    | "star"
    | "coins"
    | "crown";
  rarity: "common" | "rare" | "epic";
  unlocked: boolean;
  progress: number;
  target: number;
}

export interface Player {
  name: string;
  totalXp: number;
  gold: number;
  streak: number;
}

export interface Companion {
  name: string;
  species: "slime";
  level: number;
  mood: number;
  energy: number;
  bond: number;
}

export interface SpendingPoint {
  date: string;
  income: number;
  expense: number;
}

export interface Boss {
  name: Localized;
  maxHp: number;
  hp: number;
  daysLeft: number;
  rewardXp: number;
  rewardGold: number;
}

export interface MonthlySummary {
  balance: number;
  income: number;
  expense: number;
  savings: number;
  balanceChange: number;
  incomeChange: number;
  expenseChange: number;
  savingsChange: number;
}
