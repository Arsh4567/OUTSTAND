import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
  ArrowRight,
  Bell,
  BrainCircuit,
  Check,
  ChevronDown,
  Clock3,
  Flame,
  Gauge,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  UserRound,
  Users,
  Zap,
} from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OUTSTAND — Your goals. Your system. Your momentum." },
      {
        name: "description",
        content:
          "Start a new life with OUTSTAND — AI guidance, roadmaps, focus, habits, XP, streaks, friends, chat and notifications in one connected system.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "OUTSTAND — Your goals. Your system. Your momentum." },
      {
        property: "og:description",
        content:
          "AI guidance, focus, roadmaps, gamification and friends in one connected personal growth system.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "OUTSTAND" },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/dashboard" });
  },
  component: LandingPage,
});

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" as const } },
};
const productFeatures = [
  {
    icon: BrainCircuit,
    title: "AI Assistant",
    text: "Get guidance using your actual roadmap, tasks, focus history and progress as context.",
  },
  {
    icon: Target,
    title: "AI Roadmaps",
    text: "Turn a goal into milestones, daily actions and an adaptive path you can actually follow.",
  },
  {
    icon: Clock3,
    title: "Focus Timer",
    text: "Run distraction-free sessions and earn 2 XP for every focused minute.",
  },
  {
    icon: Check,
    title: "Habits & Tasks",
    text: "Build routines, complete meaningful actions and keep your day moving.",
  },
  {
    icon: Trophy,
    title: "XP & Levels",
    text: "Turn real actions into persistent progress with a connected gamification system.",
  },
  {
    icon: Flame,
    title: "Streaks & Momentum",
    text: "Make consistency visible without turning productivity into noise.",
  },
  {
    icon: Users,
    title: "Friends",
    text: "Search by name or UID, send requests and build your circle.",
  },
  {
    icon: MessageCircle,
    title: "Messaging",
    text: "Have private conversations with the people you connect with.",
  },
  {
    icon: Bell,
    title: "Notifications",
    text: "Get useful reminders and social updates at the right time.",
  },
  {
    icon: UserRound,
    title: "Profiles",
    text: "Customize your name, avatar and bio while showing your progress.",
  },
  {
    icon: Search,
    title: "People Search",
    text: "Find users by display name or user ID and open their profiles.",
  },
  {
    icon: Gauge,
    title: "Progress System",
    text: "Bring goals, focus, habits, roadmaps and gamification into one home.",
  },
];

function Wordmark() {
  return (
    <Link to="/" className="group flex items-center gap-3" aria-label="OUTSTAND home">
      <img
        src="/outstand-logo.png"
        alt="OUTSTAND logo"
        className="h-10 w-10 rounded-xl object-cover shadow-[0_0_28px_rgba(59,130,246,0.22)] transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105"
      />
      <span className="font-[Inter,ui-sans-serif,system-ui,sans-serif] text-[15px] font-black tracking-[0.28em] text-white">
        OUTSTAND
      </span>
    </Link>
  );
}
function CTA({ children, secondary = false }: { children: React.ReactNode; secondary?: boolean }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 380, damping: 22 }}
    >
      <Button
        asChild
        size="lg"
        className={
          secondary
            ? "h-[52px] rounded-full border border-blue-300/15 bg-blue-400/[0.06] px-7 text-white backdrop-blur-xl hover:border-blue-300/30 hover:bg-blue-400/[0.12] focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#020617]"
            : "h-[52px] rounded-full bg-blue-100 px-8 text-[#031025] shadow-[0_0_55px_rgba(59,130,246,0.34)] hover:bg-white focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#020617]"
        }
      >
        {children}
      </Button>
    </motion.div>
  );
}
function FeatureCard({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Target;
  title: string;
  text: string;
}) {
  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="group rounded-[24px] border border-blue-200/[0.08] bg-blue-950/[0.24] p-5 backdrop-blur-xl transition-colors hover:border-blue-300/25 hover:bg-blue-900/[0.24] focus-within:border-blue-300/25"
    >
      <motion.div
        whileHover={{ rotate: 6, scale: 1.05 }}
        className="grid h-10 w-10 place-items-center rounded-xl border border-blue-300/15 bg-blue-400/10 text-blue-200"
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" />
      </motion.div>
      <h3 className="mt-5 font-[Inter,ui-sans-serif,system-ui,sans-serif] text-base font-bold text-white">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-400">{text}</p>
    </motion.article>
  );
}
function ProductPreview() {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className="relative mt-14 overflow-hidden rounded-[30px] border border-blue-200/10 bg-[#061025]/95 shadow-[0_50px_140px_rgba(0,20,70,0.55)] backdrop-blur-2xl"
      aria-label="Illustrative OUTSTAND dashboard preview"
    >
      <div className="flex h-12 items-center gap-2 border-b border-blue-200/[0.07] px-5">
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-blue-300/20" />
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-blue-300/20" />
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-blue-300/20" />
        <span className="ml-3 text-[10px] font-medium tracking-[0.2em] text-slate-500">
          OUTSTAND / TODAY · EXAMPLE
        </span>
      </div>
      <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
        <div className="p-6 sm:p-9">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-300">
                Today
              </p>
              <h3 className="mt-2 font-[Inter,ui-sans-serif,system-ui,sans-serif] text-2xl font-black tracking-tight text-white">
                Know what to do next.
              </h3>
            </div>
            <div className="hidden rounded-2xl border border-blue-300/15 bg-blue-400/10 px-4 py-3 text-right sm:block">
              <div className="text-[9px] uppercase tracking-widest text-blue-200/70">
                Example XP
              </div>
              <div className="mt-1 text-lg font-black text-blue-100">+50 XP</div>
            </div>
          </div>
          <div className="mt-7 space-y-3">
            {[
              "Roadmap · Chemical Reactions",
              "Focus · 25 minute session",
              "Habit · Review today's weak concept",
            ].map((item, index) => (
              <motion.div
                key={item}
                whileHover={{ x: 4 }}
                className="flex items-center gap-3 rounded-2xl border border-blue-200/[0.07] bg-blue-900/[0.12] p-4"
              >
                <div
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${index === 0 ? "bg-blue-300 text-[#061018]" : "bg-blue-300/[0.08] text-slate-400"}`}
                  aria-hidden="true"
                >
                  {index === 0 ? <Zap className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                </div>
                <span className="text-sm font-medium text-slate-200">{item}</span>
              </motion.div>
            ))}
          </div>
        </div>
        <div className="border-t border-blue-200/[0.07] bg-blue-950/[0.2] p-6 lg:border-l lg:border-t-0 lg:p-9">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
            <BrainCircuit className="h-4 w-4" aria-hidden="true" /> AI guidance
          </div>
          <div className="mt-5 rounded-3xl border border-blue-300/10 bg-blue-400/[0.06] p-5">
            <p className="text-sm leading-6 text-slate-300">
              Example: your recent focus is consistent. Keep today's session short and targeted,
              then review the weak concept before moving on.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
            <span>Example roadmap progress</span>
            <span className="font-bold text-slate-300">34%</span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-blue-300/[0.07]"
            role="progressbar"
            aria-label="Example roadmap progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={34}
          >
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "34%" }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="h-full rounded-full bg-gradient-to-r from-blue-300 to-sky-400"
            />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-blue-200/[0.07] bg-blue-900/[0.12] p-4">
              <Flame className="h-4 w-4 text-blue-300" aria-hidden="true" />
              <p className="mt-2 text-xs text-slate-500">Example streak</p>
              <p className="mt-1 font-black text-white">7 days</p>
            </div>
            <div className="rounded-2xl border border-blue-200/[0.07] bg-blue-900/[0.12] p-4">
              <Bell className="h-4 w-4 text-blue-300" aria-hidden="true" />
              <p className="mt-2 text-xs text-slate-500">Example alerts</p>
              <p className="mt-1 font-black text-white">2 new</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
function LandingPage() {
  const reduceMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const heroY = useTransform(scrollYProgress, [0, 0.2], [0, reduceMotion ? 0 : -45]);
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);
  return (
    <div className="min-h-screen overflow-x-clip bg-[#020617] font-[Inter,ui-sans-serif,system-ui,sans-serif] text-white selection:bg-blue-400/20">
      <a
        href="#main-content"
        className="sr-only z-[200] rounded-md bg-white px-4 py-2 text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[100] h-[2px] origin-left bg-gradient-to-r from-blue-300 via-sky-400 to-indigo-400"
      />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { x: [0, 24, 0], y: [0, -18, 0], opacity: [0.18, 0.28, 0.18] }
          }
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-[12%] top-[18%] h-40 w-40 rounded-full bg-blue-500/15 blur-3xl"
        />
        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { x: [0, -28, 0], y: [0, 20, 0], opacity: [0.12, 0.22, 0.12] }
          }
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute right-[10%] top-[35%] h-56 w-56 rounded-full bg-sky-500/10 blur-3xl"
        />
      </div>
      <nav
        className="fixed left-1/2 top-4 z-50 w-[calc(100%-1.5rem)] max-w-6xl -translate-x-1/2 rounded-2xl border border-blue-200/[0.09] bg-[#03102a]/75 px-4 py-3 shadow-2xl backdrop-blur-2xl sm:px-6"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between">
          <Wordmark />
          <div className="hidden items-center gap-7 text-xs font-medium text-slate-400 md:flex">
            <a
              href="#features"
              className="rounded-md transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="rounded-md transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
              How it works
            </a>
            <a
              href="#social"
              className="rounded-md transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
              Social
            </a>
            <a
              href="#cta"
              className="rounded-md transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
              Get started
            </a>
          </div>
          <div className="flex items-center gap-2">
            <Button
              asChild
              className="hidden h-9 rounded-full bg-blue-100/[0.08] px-5 text-xs font-bold text-white ring-1 ring-blue-200/10 hover:bg-blue-100 hover:text-black sm:inline-flex"
            >
              <Link to="/auth">Get started</Link>
            </Button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              className="grid h-9 w-9 place-items-center rounded-full border border-blue-200/10 bg-blue-400/[0.04] text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 md:hidden"
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform ${mobileOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div
            id="mobile-navigation"
            className="mt-3 grid gap-1 border-t border-blue-200/[0.07] pt-3 md:hidden"
          >
            {["features", "how-it-works", "social", "cta"].map((id) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-semibold capitalize text-slate-300 hover:bg-blue-400/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
              >
                {id.replace(/-/g, " ")}
              </a>
            ))}
            <Button
              asChild
              className="mt-1 h-10 rounded-xl bg-blue-100 text-xs font-black text-black"
            >
              <Link to="/auth">Get started</Link>
            </Button>
          </div>
        )}
      </nav>
      <main id="main-content" className="relative z-10">
        <section className="mx-auto flex min-h-[92vh] max-w-6xl items-center px-5 pb-20 pt-36 sm:px-8 lg:pt-44">
          <motion.div style={{ y: heroY }} className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/15 bg-blue-400/[0.06] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-blue-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Personal growth, systemized
            </div>
            <h1 className="mt-7 max-w-3xl font-[Space_Grotesk,Inter,ui-sans-serif,system-ui,sans-serif] text-5xl font-black leading-[0.96] tracking-[-0.055em] text-white sm:text-7xl">
              Your goals. Your system. <span className="text-blue-200">Your momentum.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
              OUTSTAND turns ambition into a connected system for goals, habits, focus, roadmaps,
              progress and people — with AI guidance throughout.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <CTA>
                <Link to="/auth" className="inline-flex items-center gap-2">
                  Get started <ArrowRight className="h-4 w-4" />
                </Link>
              </CTA>
              <CTA secondary>
                <a href="#features" className="inline-flex items-center gap-2">
                  Explore the system
                </a>
              </CTA>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-5 text-xs text-slate-500">
              <div className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-300" aria-hidden="true" />
                Built around your real progress
              </div>
              <div className="inline-flex items-center gap-2">
                <Zap className="h-4 w-4 text-blue-300" aria-hidden="true" />
                Designed for consistent action
              </div>
            </div>
          </motion.div>
        </section>
        <section id="features" className="mx-auto max-w-6xl scroll-mt-28 px-5 pb-24 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-300">
              The system
            </p>
            <h2 className="mt-3 font-[Space_Grotesk,Inter,ui-sans-serif,system-ui,sans-serif] text-3xl font-black tracking-tight text-white sm:text-5xl">
              Everything connects.
            </h2>
            <p className="mt-4 text-sm leading-6 text-slate-400 sm:text-base">
              One place for the actions that compound: plan the path, do the work, track the signal,
              and keep moving.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {productFeatures.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </div>
          <ProductPreview />
        </section>
        <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-28 px-5 pb-24 sm:px-8">
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-[28px] border border-blue-200/[0.08] bg-blue-950/[0.18] p-6">
              <div className="text-xs font-black uppercase tracking-[0.18em] text-blue-300">
                01 · Decide
              </div>
              <h3 className="mt-4 text-xl font-black text-white">Turn a goal into a route.</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Use AI roadmaps and daily actions so you always know the next useful move.
              </p>
            </div>
            <div className="rounded-[28px] border border-blue-200/[0.08] bg-blue-950/[0.18] p-6">
              <div className="text-xs font-black uppercase tracking-[0.18em] text-blue-300">
                02 · Execute
              </div>
              <h3 className="mt-4 text-xl font-black text-white">Focus on the work.</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Use focus sessions, habits, tasks and quests to build momentum through actual
                action.
              </p>
            </div>
            <div
              id="social"
              className="rounded-[28px] border border-blue-200/[0.08] bg-blue-950/[0.18] p-6"
            >
              <div className="text-xs font-black uppercase tracking-[0.18em] text-blue-300">
                03 · Compound
              </div>
              <h3 className="mt-4 text-xl font-black text-white">Make progress visible.</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                XP, streaks, activity and friends turn consistency into a feedback loop you can keep
                improving.
              </p>
            </div>
          </div>
        </section>
        <section id="cta" className="mx-auto max-w-6xl scroll-mt-28 px-5 pb-20 sm:px-8">
          <div className="relative overflow-hidden rounded-[32px] border border-blue-200/10 bg-gradient-to-br from-blue-900/[0.28] via-blue-950/[0.28] to-slate-950 p-8 sm:p-12">
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl"
              aria-hidden="true"
            />
            <p className="relative text-[10px] font-black uppercase tracking-[0.2em] text-blue-300">
              Start here
            </p>
            <h2 className="relative mt-3 max-w-2xl font-[Space_Grotesk,Inter,ui-sans-serif,system-ui,sans-serif] text-3xl font-black tracking-tight text-white sm:text-5xl">
              Stop keeping your growth in your head.
            </h2>
            <p className="relative mt-4 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
              Give your goals a system, your days a direction, and your progress a place to
              compound.
            </p>
            <div className="relative mt-7">
              <CTA>
                <Link to="/auth" className="inline-flex items-center gap-2">
                  Create your system <ArrowRight className="h-4 w-4" />
                </Link>
              </CTA>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
