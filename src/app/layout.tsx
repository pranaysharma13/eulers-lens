import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
// Library CSS first, so the overrides in globals.css win on source order.
import "katex/dist/katex.min.css";
import "mafs/core.css";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s · Euler's Lens",
    default: "Euler's Lens",
  },
  description: "See and play with math concepts, from slopes to matrices.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-bg text-fg">
        <SiteHeader />
        <main className="flex flex-1 flex-col">{children}</main>
      </body>
    </html>
  );
}
