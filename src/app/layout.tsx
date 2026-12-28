import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { CheckoutBar } from "@/features/cart";
import { AnnouncementBar, AppProviders, OrdersClosedNotice, SiteFooter, SiteHeader } from "@/features/shell";
import { siteJsonLd } from "@/features/shell/site-schema";
import { getSiteUrl } from "@/lib/env.public";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: "Not Cooking Club",
  description: "Let local chefs help with your holiday table. Orders closed until 5 January.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="flex min-h-full max-w-full flex-col overflow-x-clip">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd(getSiteUrl())).replace(/</g, "\\u003c") }} />
        <AppProviders>
          <AnnouncementBar />
          <SiteHeader />
          <main id="content" className="mx-auto flex w-full min-w-0 max-w-[var(--page-max)] flex-1 flex-col px-5 py-6 sm:px-8">
            {children}
          </main>
          <SiteFooter />
          <CheckoutBar />
          <OrdersClosedNotice />
        </AppProviders>
      </body>
    </html>
  );
}
