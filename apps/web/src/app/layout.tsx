import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { PlatformProvider } from "@/context/PlatformContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "HempiCargo | Move Smart. Deliver More.",
  description:
    "HempiCargo B2B Courier & Logistics Marketplace — Compare courier rates, manage bulk shipments, book commercial transport trucks, and track parcels.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="font-sans min-h-screen bg-slate-50 text-slate-900">
        <PlatformProvider>{children}</PlatformProvider>
      </body>
    </html>
  );
}
