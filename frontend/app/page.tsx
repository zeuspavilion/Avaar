import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Hero from "./components/site/Hero";
import Explainer from "./components/site/Explainer";
import HowItWorks from "./components/site/HowItWorks";
import UseCases from "./components/site/UseCases";
import Guidelines from "./components/site/Guidelines";
import IndiaBand from "./components/site/IndiaBand";
import Reviews from "./components/site/Reviews";
import PricingSection from "./components/site/PricingSection";
import Founder from "./components/site/Founder";
import Footer from "./components/site/Footer";
import ScrollProgress from "./components/site/ScrollProgress";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Hero />
      <Explainer />
      <HowItWorks />
      <UseCases />
      <Guidelines />
      <IndiaBand />
      <Reviews />
      <PricingSection />
      <Founder />

      {/* Closing CTA */}
      <section className="relative overflow-hidden bg-ink-900 py-16 sm:py-24 lg:py-32">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
        <div className="relative mx-auto max-w-4xl px-6 text-center sm:px-10">
          <h2 className="font-podium text-[clamp(2.2rem,7vw,5rem)] uppercase leading-[0.92] tracking-tight text-white">
            Record once.
            <br />
            Never film again.
          </h2>
          <p className="mx-auto mt-8 max-w-xl font-inter text-base leading-relaxed text-ink-400">
            Create your account, upload one good recording, and start generating
            video from text today.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="group flex items-center gap-2 bg-white px-8 py-4 font-inter text-xs font-semibold uppercase tracking-widest text-ink-950 transition-colors hover:bg-ink-200"
            >
              Create your avatar
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href="/login"
              className="flex items-center gap-2 border border-white/25 px-8 py-4 font-inter text-xs uppercase tracking-widest text-white transition-all hover:border-white/60 hover:bg-white/10"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
