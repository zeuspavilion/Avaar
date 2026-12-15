export type PlanId = "creator" | "professional" | "studio";

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  price: number;
  minutes: number;
  perMinute: string;
  highlight?: boolean;
  features: string[];
}

export const PLANS: Plan[] = [
  {
    id: "creator",
    name: "Creator",
    tagline: "For solo creators & educators finding their format.",
    price: 4999,
    minutes: 500,
    perMinute: "₹10 / min",
    features: [
      "500 minutes of total generated video",
      "1 persona (voice + face clone)",
      "All 12 output languages",
      "1080p export, no watermark",
      "Queue priority: standard",
      "Email support",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    tagline: "For course creators and content teams shipping weekly.",
    price: 6999,
    minutes: 800,
    perMinute: "₹8.75 / min",
    highlight: true,
    features: [
      "800 minutes of total generated video",
      "3 personas (voice + face clones)",
      "All 12 output languages",
      "1080p export, no watermark",
      "Queue priority: high",
      "Script variants + bulk generation",
      "Priority email + WhatsApp support",
    ],
  },
  {
    id: "studio",
    name: "Studio",
    tagline: "For agencies and brands running avatars at scale.",
    price: 14999,
    minutes: 1200,
    perMinute: "₹12.5 / min",
    features: [
      "1200 minutes of total generated video",
      "Unlimited personas",
      "All 12 output languages",
      "1080p export, no watermark",
      "Queue priority: highest — dedicated GPU slot",
      "Team seats + shared persona library",
      "Onboarding call with the founder",
    ],
  },
];

export const ENTERPRISE_EMAIL = "abhisheknairs028@gmail.com";

export function planById(id: PlanId | null | undefined): Plan | null {
  if (!id) return null;
  return PLANS.find((p) => p.id === id) ?? null;
}

export function formatINR(n: number): string {
  return "₹" + n.toLocaleString("en-IN");
}
