// Made by Abhishek Sajeev Nair
import type { Metadata } from "next";

import "./globals.css";
import { SessionProvider } from "./lib/session";
import DevMark from "./components/DevMark";

export const metadata: Metadata = {
  title: "Persona AI — India's only AI Avatar Studio | by Abhishek & Zia",
  description:
    "Persona AI turns one recording of you into an unlimited AI avatar. Clone your voice, re-script your video, and publish in 12 languages. Built in India by Abhishek & Zia.",
  authors: [{ name: "Abhishek Sajeev Nair" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased`}>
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
        {process.env.NODE_ENV === "development" && <DevMark />}

      </body>
    </html>
  );
}

