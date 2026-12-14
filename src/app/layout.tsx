import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Tracker } from "@/components/Tracker";
import { Analytics } from "@vercel/analytics/next";
import { SITE } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

const DESC = "Free, open source animated UI components. Each one is a single HTML file you copy or download. No sign up, no account, and a free MCP server so your coding agent can add them for you.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "kinetic · Free animated UI components",
  description: DESC,
  applicationName: "kinetic",
  keywords: ["animated UI components", "free UI components", "open source components", "HTML components", "MCP server", "Claude Code", "Cursor", "Tailwind", "React components", "copy paste components"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: SITE, siteName: "kinetic", title: "kinetic · Free animated UI components", description: DESC },
  twitter: { card: "summary_large_image", title: "kinetic · Free animated UI components", description: DESC },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body className={`${inter.variable} ${geistMono.variable} font-sans antialiased`}>
        {children}
        <Tracker />
        <Analytics />
      </body>
    </html>
  );
}
