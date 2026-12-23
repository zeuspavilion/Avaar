"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { useSession } from "../../lib/session";

const NAV_LINKS = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Use cases", href: "/#use-cases" },
  { label: "Pricing", href: "/pricing" },
  { label: "Reviews", href: "/#reviews" },
];

interface Props {
  /** Solid bar for interior pages; transparent when overlaid on the hero video. */
  solid?: boolean;
}

export default function Navbar({ solid = false }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, ready } = useSession();

  const ctaHref = user ? "/dashboard" : "/login";
  const ctaLabel = user ? "Open studio" : "Sign in";

  return (
    <>
      <nav
        className={[
          "w-full flex items-center justify-between px-6 sm:px-10 lg:px-16 py-5 lg:py-7",
          solid
            ? "sticky top-0 z-40 border-b border-white/10 bg-ink-950/85 backdrop-blur-xl"
            : "absolute top-0 left-0 z-30",
        ].join(" ")}
      >
        {/* Brand */}
        <Link href="/" className="group flex flex-col leading-none">
          <span className="font-podium text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
            Persona AI
          </span>
          <span className="mt-1 font-inter text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-white/45 transition-colors group-hover:text-white/70">
            by Abhishek Nair
          </span>
        </Link>

        {/* Centre links */}
        <div className="hidden md:flex items-center gap-9">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="font-inter text-sm uppercase tracking-widest text-white/80 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right CTA */}
        <div className="hidden md:flex items-center gap-3">
          {ready && user && (
            <span className="font-inter text-[11px] uppercase tracking-widest text-white/40">
              {user.name}
            </span>
          )}
          <Link
            href={ctaHref}
            className="group flex items-center gap-2 border border-white/30 px-6 py-3 font-inter text-xs uppercase tracking-widest text-white transition-all hover:border-white/60 hover:bg-white/10"
          >
            {ctaLabel}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Hamburger */}
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          className="md:hidden flex flex-col items-end space-y-1.5 p-1"
        >
          <div className="h-0.5 w-6 bg-white" />
          <div className="h-0.5 w-6 bg-white" />
          <div className="h-0.5 w-4 bg-white" />
        </button>
      </nav>

      {/* Mobile overlay */}
      <div
        className={[
          "fixed inset-0 z-50 w-screen overflow-x-hidden bg-black/95 backdrop-blur-sm transition-all duration-500 md:hidden",
          menuOpen ? "visible opacity-100" : "invisible opacity-0",
        ].join(" ")}
      >
        <div className="flex items-center justify-between px-6 py-5">
          <span className="font-podium text-2xl font-bold uppercase tracking-wider text-white">
            Persona AI
          </span>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="p-1 text-white"
          >
            <X className="h-7 w-7" />
          </button>
        </div>

        <div className="flex h-[calc(100%-84px)] flex-col justify-center gap-5 px-6 pb-24">
          {NAV_LINKS.map((link, i) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-podium text-3xl uppercase leading-none text-white sm:text-5xl"
              style={{
                transitionDelay: `${i * 80 + 100}ms`,
                transitionProperty: "opacity, transform",
                transitionDuration: "500ms",
                opacity: menuOpen ? 1 : 0,
                transform: menuOpen ? "translateY(0)" : "translateY(20px)",
              }}
            >
              {link.label}
            </Link>
          ))}

          <Link
            href={ctaHref}
            onClick={() => setMenuOpen(false)}
            className="mt-6 flex w-fit items-center gap-2 border border-white/30 px-6 py-3 font-inter text-xs uppercase tracking-widest text-white"
            style={{
              transitionDelay: `${NAV_LINKS.length * 80 + 100}ms`,
              transitionProperty: "opacity, transform",
              transitionDuration: "500ms",
              opacity: menuOpen ? 1 : 0,
              transform: menuOpen ? "translateY(0)" : "translateY(20px)",
            }}
          >
            {ctaLabel}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </>
  );
}
