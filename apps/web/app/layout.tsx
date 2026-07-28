import "./globals.css";
import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import { TopNav } from "@/components/TopNav";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["opsz", "SOFT"],
});

export const metadata: Metadata = {
  title: "Shikor — Local Experiences",
  description: "Stay with hosts, learn hands-on skills, explore the countryside.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      {/* suppressHydrationWarning: browser extensions (e.g. Grammarly) inject
          attributes into <body> before hydration; only this element's
          attribute mismatches are ignored. */}
      <body
        suppressHydrationWarning
        className="min-h-screen bg-bg text-fg font-sans antialiased"
      >
        <TopNav />
        <main className="container py-10 md:py-14">{children}</main>
      </body>
    </html>
  );
}
