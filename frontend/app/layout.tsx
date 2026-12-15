import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "./lib/session";

const inter = Inter({
  variable: "--font-inter-google",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Persona AI — India's only AI Avatar Studio | by Abhishek Nair",
  description:
    "Persona AI turns one recording of you into an unlimited AI avatar. Clone your voice, re-script your video, and publish in 12 languages. Built in India by Abhishek Nair.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <head>
        {/* Display face for the wordmark + headings (spec'd font, hosted CDN) */}
        <link
          rel="stylesheet"
          href="https://db.onlinewebfonts.com/c/8b75d9dcff6a48c35a46656192adf019?family=FSP+DEMO+-+PODIUM+Sharp+4.11"
        />
        {/* Scroll-reveal is JS-driven — without it, show the content outright */}
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
      </head>
      <body className="min-h-full flex flex-col bg-ink-950">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
