import type { Metadata } from "next";
import { HowItWorks } from "@/features/shell/how-it-works";

export const metadata: Metadata = {
  title: "How it works · Not Cooking Club",
  description: "Order until 27 December. You pay the cook directly and pick up or book a courier.",
  robots: { index: false, follow: false },
};

export default function HowItWorksPage() {
  return <HowItWorks />;
}
