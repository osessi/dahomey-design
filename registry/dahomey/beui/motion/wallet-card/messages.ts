/**
 * Wallet Card, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const walletCardMessages = {
  notifications: "Notifications",
  balance: "Balance",
  showBalance: "Show balance",
  hideBalance: "Hide balance",
  search: "Search",
  searchPlaceholder: "Search",
  noMatches: "No matches",
  noRecent: "No recent searches",
  selectAccount: "Select account",
  send: "Send",
  deposit: "Deposit",
  swap: "Swap",
  buy: "Buy",
  copied: "Copied",
  copyAddress: "Copy address",
};

export type WalletCardMessages = typeof walletCardMessages;
