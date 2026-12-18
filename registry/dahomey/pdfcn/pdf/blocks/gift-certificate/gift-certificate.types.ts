/**
 * Chèque cadeau, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export interface GiftCertificateData {
  companyName: string;
  companyLogo?: string;
  amount: number;
  currency?: string;
  recipientName: string;
  senderName: string;
  message?: string;
  certificateCode: string;
  expiryDate: string;
  redemptionInstructions?: string;
  terms?: string;
  companyContact?: string;
  accentColor?: string;
  renderingBase?: "takumi" | "forme";
}
