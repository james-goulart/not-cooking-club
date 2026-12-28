import type { Metadata } from "next";
import { HowItWorks } from "@/features/shell/how-it-works";

export const metadata: Metadata = {
  title: "How it works · Not Cooking Club",
  description: "Orders closed until 5 January. You can still build a cart. You pay the chef directly.",
  robots: { index: false, follow: false },
};

export default function HowItWorksPage() {
  return <HowItWorks />;
}
