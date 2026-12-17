import type { Metadata } from "next";
import { Inter, Vazirmatn } from "next/font/google";
import localFont from "next/font/local";

import { AppProviders } from "@/components/providers/app-providers";
import { AppShell } from "@/components/layout/app-shell";
import { fa } from "@/lib/i18n/fa";
import "./globals.css";

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
})

// IRANSansX FaNum is the design font of the Figma file; bundled so every device renders it, not only machines that have it installed.
const iranSans = localFont({
  variable: "--font-iransans",
  display: "swap",
  src: [
    { path: "./fonts/IRANSansXFaNum-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/IRANSansXFaNum-Medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/IRANSansXFaNum-DemiBold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/IRANSansXFaNum-Bold.ttf", weight: "700", style: "normal" },
  ],
});

// Latin letters and ASCII digits (file names, URLs, "B2B") use Inter, as in the Figma file.
// Persian text keeps Vazirmatn; numbers meant to look Persian are written with Persian digits.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${fa.app.nameLatin} | ${fa.app.name}`,
  description: fa.app.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      dir="rtl"
      lang="fa"
      className={`${iranSans.variable} ${vazirmatn.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
