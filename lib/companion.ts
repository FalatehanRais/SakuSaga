/**
 * Companion shop catalogue. Prices live here only, so the server action never
 * trusts a price sent by the client.
 */
export const COMPANION_ITEMS = {
  crown: 120,
  shirt: 250,
  lamp: 400,
} as const;

export type CompanionItemId = keyof typeof COMPANION_ITEMS;

export const COMPANION_ITEM_IDS = ["crown", "shirt", "lamp"] as const;
