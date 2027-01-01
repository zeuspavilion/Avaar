"use client";

import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { ENTERPRISE_EMAIL } from "../../lib/plans";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Use cases", href: "/#use-cases" },
      { label: "Recording rules", href: "/#guidelines" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Create account", href: "/register" },
      { label: "Studio", href: "/dashboard" },
      { label: "Generate video", href: "/dashboard/create" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About the founders", href: "/#founder" },
      { label: "Reviews", href: "/#reviews" },
      { label: "Enterprise", href: "/pricing#pricing" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-ink-800 bg-ink-950">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <div className="font-podium text-3xl font-bold uppercase tracking-wider text-white">
              Persona AI
            </div>
            <div className="mt-2 font-inter text-[10px] uppercase tracking-[0.28em] text-ink-500">
              by Abhishek & Zia
            </div>
            <p className="mt-6 max-w-sm font-inter text-sm leading-relaxed text-ink-400">
              India&apos;s only Persona AI avatar platform. Clone your face and
              voice from one recording, then generate video in 12 languages from
              text.
            </p>
            <a
              href={`mailto:${ENTERPRISE_EMAIL}`}
              className="group mt-6 inline-flex items-center gap-2 font-inter text-sm text-ink-300 transition-colors hover:text-white"
            >
              <Mail className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
              <span className="break-all">{ENTERPRISE_EMAIL}</span>
            </a>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <div className="font-inter text-[11px] uppercase tracking-[0.25em] text-ink-500">
                {col.title}
              </div>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 font-inter text-sm text-ink-300 transition-all duration-300 hover:translate-x-0.5 hover:text-white"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-ink-800 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-inter text-xs text-ink-500">
            © {new Date().getFullYear()} Persona AI — founded by Abhishek Nair & Zia,
            Pillai College of Engineering. All rights reserved.
          </p>
          <p className="font-inter text-xs text-ink-600">
            Upload only footage you own or have written consent to clone.
          </p>
        </div>
      </div>
    </footer>
  );
}
