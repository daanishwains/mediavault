// Shared plan capability matrix. Used by server (to enforce) and UI (to display).
export type PlanId = "free" | "pro" | "plus";

export type PlanCaps = {
  id: PlanId;
  name: string;
  price: string;
  dailyDownloads: number; // -1 = unlimited
  allowAudio: boolean;
  maxQualityLabel: string;
  historyDays: number; // -1 = forever
  batchSize: number;
  perks: string[];
  accent: string; // tailwind gradient
};

export const PLANS: Record<PlanId, PlanCaps> = {
  free: {
    id: "free",
    name: "Free",
    price: "$0",
    dailyDownloads: 5,
    allowAudio: false,
    maxQualityLabel: "Best available",
    historyDays: 7,
    batchSize: 1,
    perks: ["5 downloads / day", "Best available quality", "7-day history", "Ad-free UI"],
    accent: "from-muted/40 to-muted/10",
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: "$9/mo",
    dailyDownloads: 100,
    allowAudio: true,
    maxQualityLabel: "Best available",
    historyDays: 90,
    batchSize: 10,
    perks: [
      "100 downloads / day",
      "MP3 audio extraction",
      "Best available quality",
      "90-day history",
      "Priority queue",
    ],
    accent: "from-primary/40 to-primary/5",
  },
  plus: {
    id: "plus",
    name: "Plus",
    price: "$19/mo",
    dailyDownloads: -1,
    allowAudio: true,
    maxQualityLabel: "Best available",
    historyDays: -1,
    batchSize: 50,
    perks: [
      "Unlimited downloads",
      "MP3 + lossless audio",
      "Best available quality",
      "Forever history",
      "Bulk export & early features",
    ],
    accent: "from-amber-500/40 to-amber-500/5",
  },
};

export function planLabel(p: PlanId) {
  return PLANS[p].name;
}
