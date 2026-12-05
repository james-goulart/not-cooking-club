import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppProviders, SiteFooter, SiteHeader } from "@/features/shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nothing to Eat Club",
  description: "Homemade food and meal prep from independent local cooks.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full max-w-full flex-col overflow-x-clip">
        <AppProviders>
          <SiteHeader />
          <main id="content" className="mx-auto flex w-full min-w-0 max-w-[var(--page-max)] flex-1 flex-col px-4 py-8">
            {children}
          </main>
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}
