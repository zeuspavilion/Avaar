"use client";

import {
  Building2,
  GraduationCap,
  HeartPulse,
  Landmark,
  Megaphone,
  ShoppingBag,
  Smartphone,
  UserRoundCog,
  Users,
} from "lucide-react";
import Reveal from "./Reveal";

const CASES = [
  {
    icon: GraduationCap,
    tag: "Education",
    title: "Teach a hundred lessons without filming a hundred times",
    body: "Coaching institutes, EdTech platforms and independent tutors carry the same problem: the syllabus changes, the recording doesn't. With a persona, a faculty member records once and the entire course library is generated from scripts. Update a formula, regenerate that lesson alone — nobody has to re-shoot a module because one definition changed.",
    examples: [
      "Full course libraries generated from a lesson plan",
      "The same lecture in English and Hindi for tier-2 and tier-3 batches",
      "Doubt-solving clips produced overnight instead of over a weekend",
      "Consistent on-camera faculty presence even when they're travelling",
    ],
  },
  {
    icon: Smartphone,
    tag: "Social media",
    title: "Post daily without being on camera daily",
    body: "Short-form platforms reward volume and consistency, which is exactly what human filming schedules can't sustain. Creators use Persona AI to keep a daily posting cadence — write five hooks in the morning, have five talking-head cuts by lunch, all with the same face the audience already trusts.",
    examples: [
      "Daily reels, shorts and TikToks from written hooks",
      "A/B testing five openings for the same video",
      "Repurposing one blog post into a week of talking-head clips",
      "Staying live during exams, travel or illness",
    ],
  },
  {
    icon: Users,
    tag: "Social avatars",
    title: "A persistent digital you across every platform",
    body: "A social avatar is your identity, decoupled from your calendar. Your persona can host a community welcome video, answer the twenty questions every new member asks, appear inside a Discord or WhatsApp onboarding flow, and greet people in their own language — all while the actual you is asleep.",
    examples: [
      "Virtual hosts and always-on community faces",
      "Personalised welcome clips at scale",
      "Digital twins for creators managing multiple brands",
      "Multilingual greetings from one recorded persona",
    ],
  },
  {
    icon: Megaphone,
    tag: "Marketing",
    title: "Founder-led marketing that actually scales",
    body: "Audiences respond to a person, not a logo. Persona AI lets a founder stay the face of every launch video, ad variant and landing-page explainer without turning their week into a shoot schedule. Ten ad variants become ten scripts instead of ten production days.",
    examples: [
      "Founder-narrated ad creatives at volume",
      "Landing-page explainers per product line",
      "Launch announcements localised per market",
      "Fast creative iteration when copy changes",
    ],
  },
  {
    icon: Building2,
    tag: "Corporate & L&D",
    title: "Internal training that stays current",
    body: "Compliance decks, SOP walkthroughs and onboarding videos go stale the moment a policy changes — and nobody wants to book the same executive again. Persona AI regenerates the affected sections from updated text, so training libraries stay accurate instead of quietly rotting.",
    examples: [
      "Onboarding modules kept in sync with policy",
      "Compliance refreshers per region and language",
      "Executive updates to distributed teams",
      "SOP walkthroughs for factory and field staff",
    ],
  },
  {
    icon: ShoppingBag,
    tag: "Sales & outreach",
    title: "Personal video at inbox scale",
    body: "A talking-head video outperforms a text email — but nobody can film three hundred of them. Generate a batch where each script is personalised to the prospect, and send video that looks like it was recorded for one person, because in every way that matters to them, it was.",
    examples: [
      "Personalised prospecting videos in batches",
      "Product demos tailored per vertical",
      "Follow-ups that reference the last call",
      "Post-demo recaps sent the same day",
    ],
  },
  {
    icon: HeartPulse,
    tag: "Healthcare & wellness",
    title: "Clinician-fronted patient education",
    body: "Patients trust a doctor's face over a leaflet. Clinics use personas to produce pre-procedure explanations, post-op care instructions and medication guidance in the patient's own language, delivered by their actual practitioner rather than a stock voiceover.",
    examples: [
      "Pre- and post-procedure instruction videos",
      "Regional-language patient guidance",
      "Wellness and therapy programme check-ins",
      "Consistent advice across every branch",
    ],
  },
  {
    icon: Landmark,
    tag: "Public & civic",
    title: "One announcement, every language",
    body: "Government bodies, universities and NGOs communicate to audiences that don't share a language. A single spokesperson recording becomes a multilingual announcement set — same trusted face, same voice character, delivered in the language each community actually uses.",
    examples: [
      "Multilingual public announcements",
      "Campus-wide notices from the same official",
      "Awareness campaigns across states",
      "Field-team briefings without travel",
    ],
  },
  {
    icon: UserRoundCog,
    tag: "Agencies",
    title: "Client output without client shoot days",
    body: "Agencies bill for output but bleed margin on production. Hold a persona per client spokesperson and deliver monthly video packages with a fraction of the crew time. The Studio plan exists specifically for this shape of work.",
    examples: [
      "Retainer video packages per client",
      "Fast turnaround on approved scripts",
      "A shared persona library across the team",
      "Predictable cost per delivered minute",
    ],
  },
];

/** One persona in the middle, its distribution channels around it. */
function DistributionDiagram() {
  const spokes = [
    { label: "YouTube", angle: -90 },
    { label: "Instagram", angle: -50 },
    { label: "LMS / courses", angle: -10 },
    { label: "Ads", angle: 30 },
    { label: "Email outreach", angle: 70 },
    { label: "WhatsApp", angle: 110 },
    { label: "Internal training", angle: 150 },
    { label: "Websites", angle: 190 },
    { label: "LinkedIn", angle: 230 },
  ];
  const cx = 300;
  const cy = 220;
  const r = 150;

  return (
    <div className="max-w-full overflow-x-auto rounded-2xl border border-ink-800 bg-ink-900/60 p-6 sm:p-10">
      <svg
        viewBox="0 0 600 440"
        className="h-auto w-full min-w-[520px]"
        role="img"
        aria-label="Diagram: one recorded persona at the centre, distributed to YouTube, Instagram, courses, ads, email outreach, WhatsApp, internal training, websites and LinkedIn."
      >
        <defs>
          <radialGradient id="core-glow">
            <stop offset="0%" stopColor="#7c5cff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#7c5cff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={cx} cy={cy} r={130} fill="url(#core-glow)" />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#22222b"
          strokeWidth="1"
          strokeDasharray="4 8"
        />

        {spokes.map((spoke) => {
          const rad = (spoke.angle * Math.PI) / 180;
          const x = cx + Math.cos(rad) * r;
          const y = cy + Math.sin(rad) * r;
          const anchor = Math.abs(spoke.angle) > 100 ? "end" : "start";
          const labelX = cx + Math.cos(rad) * (r + 14);
          const labelY = cy + Math.sin(rad) * (r + 14) + 4;

          return (
            <g key={spoke.label}>
              <line
                x1={cx + Math.cos(rad) * 62}
                y1={cy + Math.sin(rad) * 62}
                x2={x}
                y2={y}
                stroke="#32323d"
                strokeWidth="1.5"
              />
              <circle cx={x} cy={y} r={5} fill="#7c5cff" />
              <text
                x={labelX}
                y={labelY}
                textAnchor={anchor}
                fill="#9a9aad"
                fontSize="13"
              >
                {spoke.label}
              </text>
            </g>
          );
        })}

        <circle cx={cx} cy={cy} r={58} fill="#0f0f13" stroke="#7c5cff" strokeWidth="2" />
        <text
          x={cx}
          y={cy - 4}
          textAnchor="middle"
          fill="#ffffff"
          fontSize="15"
          fontWeight="700"
        >
          ONE
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" fill="#9a80ff" fontSize="13">
          persona
        </text>
      </svg>
    </div>
  );
}

export default function UseCases() {
  return (
    <section id="use-cases" className="bg-ink-950 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-accent" />
            <span className="font-inter text-[11px] uppercase tracking-[0.3em] text-accent-bright">
              Where it&apos;s used
            </span>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <h2 className="mt-6 max-w-4xl font-podium text-[clamp(2rem,5vw,4rem)] uppercase leading-[0.95] tracking-tight text-white">
            Anywhere a real person has to say something more than once.
          </h2>
        </Reveal>

        <Reveal delay={140}>
          <p className="mt-6 max-w-2xl font-inter text-base leading-relaxed text-ink-400">
            Persona AI isn&apos;t built for one niche. It&apos;s built for the
            bottleneck every niche shares — a human being who has to physically be
            in front of a camera for the content to exist.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {CASES.map((useCase, i) => (
            <Reveal key={useCase.tag} delay={(i % 3) * 90}>
              <div className="group flex h-full flex-col rounded-2xl border border-ink-800 bg-ink-900/60 p-8 transition-all hover:border-accent/40 hover:bg-ink-900">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-ink-700 bg-ink-850 transition-colors group-hover:border-accent/50">
                    <useCase.icon className="h-5 w-5 text-accent-bright" />
                  </span>
                  <span className="font-inter text-[11px] uppercase tracking-[0.25em] text-ink-500">
                    {useCase.tag}
                  </span>
                </div>

                <h3 className="mt-6 font-inter text-lg font-semibold leading-snug text-white">
                  {useCase.title}
                </h3>

                <p className="mt-4 font-inter text-sm leading-relaxed text-ink-400">
                  {useCase.body}
                </p>

                <ul className="mt-6 space-y-2 border-t border-ink-800 pt-5">
                  {useCase.examples.map((example) => (
                    <li
                      key={example}
                      className="flex gap-3 font-inter text-[13px] text-ink-300"
                    >
                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" />
                      {example}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-20 grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <div>
              <h3 className="font-podium text-[clamp(1.6rem,3.5vw,2.6rem)] uppercase leading-tight tracking-tight text-white">
                Record once. Distribute everywhere.
              </h3>
              <p className="mt-5 font-inter text-base leading-relaxed text-ink-400">
                The persona is the asset. Once it exists, every channel you
                publish on is just another script and another export — the same
                trusted face carrying your brand across course platforms, social
                feeds, ad accounts, inboxes and internal tools.
              </p>
              <p className="mt-4 font-inter text-base leading-relaxed text-ink-400">
                That&apos;s the shift: your on-camera presence stops being a
                scheduling problem and becomes infrastructure.
              </p>
            </div>
          </Reveal>
          {/* min-w-0 — without it the grid track stretches to the diagram's min-width */}
          <Reveal delay={100} className="min-w-0">
            <DistributionDiagram />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
