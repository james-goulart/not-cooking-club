import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComponentShowcase } from "@/features/shell/component-showcase";
import { isComponentShowcaseEnabled } from "@/features/shell/showcase-access";

export const metadata: Metadata = {
  title: "UI showcase",
  robots: { index: false, follow: false },
};

export default function ComponentShowcasePage() {
  if (!isComponentShowcaseEnabled()) notFound();
  return <ComponentShowcase />;
}
