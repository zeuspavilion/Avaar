"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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

  // Lock page scroll while the mobile menu is open, and close it on Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <nav
        className={[
          "w-full flex items-center justify-between px-5 py-4 sm:px-10 sm:py-5 lg:px-16 lg:py-7",
          solid
            ? "sticky top-0 z-40 border-b border-white/10 bg-ink-950/85 backdrop-blur-xl"
            : "absolute top-0 left-0 z-30",
        ].join(" ")}
      >
        {/* Brand */}
        <Link href="/" className="group flex flex-col leading-none">
          <span className="font-podium text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white transition-colors duration-300 group-hover:text-accent-bright">
            Persona AI
          </span>
          <span className="mt-1 font-inter text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-white/45 transition-colors duration-300 group-hover:text-white/80">
            by Abhishek &amp; Zia
          </span>
        </Link>

        {/* Centre links */}
        <div className="hidden md:flex items-center gap-9">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="nav-link font-inter text-sm uppercase tracking-widest text-white/80 transition-colors duration-300 hover:text-white"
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
            className="btn-shine group flex items-center gap-2 border border-white/30 px-6 py-3 font-inter text-xs uppercase tracking-widest text-white hover:border-white/70 hover:bg-white/10"
          >
            {ctaLabel}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Hamburger — generous tap target */}
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(true)}
          className="group -mr-2 flex h-11 w-11 flex-col items-end justify-center gap-1.5 p-2 md:hidden"
        >
          <span className="h-0.5 w-6 bg-white transition-all duration-300 group-hover:w-4" />
          <span className="h-0.5 w-6 bg-white" />
          <span className="h-0.5 w-4 bg-white transition-all duration-300 group-hover:w-6" />
        </button>
      </nav>

      {/* Mobile overlay */}
      <div
        id="mobile-menu"
        aria-hidden={!menuOpen}
        className={[
          "fixed inset-0 z-50 overflow-hidden bg-black/95 backdrop-blur-md transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden",
          menuOpen ? "visible opacity-100" : "invisible opacity-0",
        ].join(" ")}
      >
        <div
          aria-hidden
          className="animate-orb pointer-events-none absolute -right-20 top-20 h-64 w-64 rounded-full bg-accent/30 blur-[90px]"
        />
        <div className="relative flex items-center justify-between px-6 py-5">
          <span className="font-podium text-2xl font-bold uppercase tracking-wider text-white">
            Persona AI
          </span>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="-mr-2 flex h-11 w-11 items-center justify-center p-2 text-white transition-transform duration-300 active:scale-90"
          >
            <X className="h-7 w-7" />
          </button>
        </div>

        <div className="relative flex h-[calc(100%-84px)] flex-col justify-center gap-2 px-6 pb-24">
          {NAV_LINKS.map((link, i) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="group flex items-center justify-between border-b border-white/10 py-4 font-podium text-3xl uppercase leading-none text-white transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] active:text-accent-bright sm:text-5xl"
              style={{
                transitionDelay: `${i * 70 + 80}ms`,
                opacity: menuOpen ? 1 : 0,
                transform: menuOpen ? "translateY(0)" : "translateY(24px)",
              }}
            >
              {link.label}
              <ArrowUpRight className="h-5 w-5 text-white/40 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-accent-bright" />
            </Link>
          ))}

          <Link
            href={ctaHref}
            onClick={() => setMenuOpen(false)}
            className="btn-shine mt-8 flex w-full items-center justify-center gap-2 bg-white px-6 py-4 font-inter text-xs font-semibold uppercase tracking-widest text-ink-950 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transitionDelay: `${NAV_LINKS.length * 70 + 120}ms`,
              opacity: menuOpen ? 1 : 0,
              transform: menuOpen ? "translateY(0)" : "translateY(24px)",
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
