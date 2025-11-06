import { PriceRule } from "@prisma/client";

export function computePriceCents(rules: PriceRule[], date: Date): number {
  const m = date.getHours() * 60 + date.getMinutes();
  const dow = date.getDay();
  const r = rules.find((r) => r.dow === dow && m >= r.startMin && m < r.endMin);
  if (!r) return 5000;
  return Math.round(r.basePriceCents * (1 + (r.dynamicPct || 0) / 100));
}


