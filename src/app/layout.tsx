import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FreeResend - Self-hosted Email Service | Free and Open Source",
  description:
    "Open-source, self-hosted alternative to Resend. The software is free. It sends through your own Amazon SES account, has a Resend-style API and can create your DNS records.",
  keywords: "resend alternative, self-hosted email, amazon ses, transactional email, email api, open source",
  authors: [{ name: "Emad Ibrahim", url: "https://x.com/eibrahim" }],
  creator: "Emad Ibrahim",
  openGraph: {
    title: "FreeResend - Self-hosted Alternative to Resend",
    description: "Free, open-source software • Resend-style API • Complete control over your email infrastructure",
    url: "https://freeresend.com",
    siteName: "FreeResend",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FreeResend - Self-hosted Alternative to Resend",
    description: "Free, open-source software • Resend-style API • Complete control over your email infrastructure",
    creator: "@eibrahim",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <Script
          defer
          src="https://analytics.hub.elitecoders.ai/umami"
          data-website-id="14571765-f9b8-4ced-b501-61413f2bdabf"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
