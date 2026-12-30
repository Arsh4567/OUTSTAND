import { createFileRoute } from "@tanstack/react-router";
import { motion, MotionConfig } from "framer-motion";
import {
  Loader2,
  RefreshCw,
  ArrowRight,
  Timer,
  CheckCircle2,
  SlidersHorizontal,
  CalendarClock,
  ListChecks,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useDashboard } from "@/hooks/useDashboard";
import { useAuth, displayNameOf } from "@/hooks/use-auth";
import { useAppState } from "@/hooks/use-app-state";
import { useDailyLog } from "@/hooks/use-dopamine";
import {
  DashboardWelcome,
  DashboardHabits,
  DashboardIntelligence,
  DashboardMomentum,
} from "@/components/dashboard/DashboardSections";
import { RecentActivityPanel } from "@/components/dashboard/RecentActivityPanel";
import { todayISO } from "@/lib/habits";
import { useTodayExecution } from "@/hooks/use-today-execution";

export const Route = createFileRoute("/_authenticated/dashboard")({ component: DashboardPage });

function DashboardPage() {
  const { snapshot, isLoading, loadError } = useDashboard();
  const { user, profile } = useAuth();
  const { toggleToday, habits, sessions, outstand, xp, bestStreak } = useAppState();
  const { log } = useDailyLog();
  const execution = useTodayExecution();

  if (isLoading || execution.loading)
    return (
      <div className="grid min-h-screen bg-background text-foreground place-items-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-muted-foreground">
            Building your day
          </p>
        </div>
      </div>
    );
  if (loadError || execution.error)
    return (
      <div className="grid min-h-screen bg-background px-4 text-foreground place-items-center">
        <div className="max-w-md rounded-2xl border border-destructive/20 bg-card p-6 text-center shadow-soft">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-destructive">
            Something went wrong
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {loadError || execution.error}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-foreground px-4 py-2 text-xs font-bold text-background transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Try again
          </button>
        </div>
      </div>
    );

  const name = displayNameOf(user, profile) || snapshot.userName || "there";
  const today = todayISO();
  const completedHabits = habits.filter((habit) => habit.history?.includes(today)).length;
  const habitCount = habits.length;
  const focusMinutes = sessions
    .filter((session) => session.completed)
    .reduce((sum, session) => sum + Math.max(0, session.durationMin || 0), 0);
  const hasHabits = habitCount > 0;
  const scoreValue = log?.score != null ? String(log.score) : null;
  const nextHabit = habits.find((habit) => !habit.history?.includes(today));
  const nextTask = execution.summary.task;

  const rightNowTitle = !hasHabits
    ? "Build your habit system"
    : nextTask
      ? nextTask.title
      : nextHabit
        ? `Complete ${nextHabit.name}`
        : execution.summary.required > 0 && execution.summary.completionPct >= 100
          ? "Protect today's momentum"
          : "Plan your next useful move";

  const rightNowDescription = !hasHabits
    ? "Pick the habits that actually matter to you before adding more to today's workload."
    : nextTask
      ? nextTask.status === "in_progress"
        ? `This block is active now. ${nextTask.successCriteria || "Finish the defined outcome before moving on."}`
        : `${nextTask.estimatedMinutes} min · ${nextTask.successCriteria || nextTask.instructions}`
      : nextHabit
        ? "One unfinished habit is your clearest routine action today."
        : execution.summary.required > 0 && execution.summary.completionPct >= 100
          ? "Your required roadmap work is complete. A review is more useful than filler work."
          : "Your current plan has no obvious next execution block.";

  return (
    <MotionConfig reducedMotion="user">
      <div className="outstand-dashboard min-h-screen overflow-x-hidden bg-background text-foreground">
        <main className="mx-auto w-full max-w-7xl space-y-4 px-3 pb-20 pt-4 sm:space-y-5 sm:px-6 sm:pt-6 lg:px-8 lg:pt-7">
          <DashboardWelcome name={name} quote={snapshot.quote} />
          <DashboardIntelligence
            habits={habits}
            sessions={sessions}
            completedHabits={completedHabits}
            focusMinutes={focusMinutes}
            bestStreak={bestStreak}
          />
          <DashboardMomentum
            xp={snapshot.totalXp || xp}
            level={snapshot.level}
            xpPct={snapshot.xpPct}
            streak={snapshot.streak}
            completedHabits={completedHabits}
            habitCount={habitCount}
            focusMinutes={focusMinutes}
          />

          <section
            aria-labelledby="right-now-heading"
            className="rounded-[22px] border border-primary/15 bg-primary/[0.035] p-4 shadow-sm sm:rounded-[24px] sm:p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-primary">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10">
                    <CalendarClock className="h-3.5 w-3.5" />
                  </span>{" "}
                  Right now
                </div>
                <h2
                  id="right-now-heading"
                  className="mt-1.5 break-words text-xl font-black tracking-tight text-foreground"
                >
                  {rightNowTitle}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                  {rightNowDescription}
                </p>
              </div>
              <Link
                to={
                  !hasHabits
                    ? "/habits"
                    : nextTask
                      ? "/roadmap"
                      : nextHabit
                        ? "/habits"
                        : "/roadmap"
                }
                className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.14em] text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 sm:w-auto"
              >
                <>
                  {!hasHabits ? (
                    <SlidersHorizontal className="h-4 w-4" />
                  ) : nextTask ? (
                    <ListChecks className="h-4 w-4" />
                  ) : nextHabit ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Timer className="h-4 w-4" />
                  )}
                </>{" "}
                {!hasHabits
                  ? "Select habits"
                  : nextTask
                    ? "Open today's plan"
                    : nextHabit
                      ? "Go to habits"
                      : "Open roadmap"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {execution.summary.required > 0 && (
              <div className="mt-4 border-t border-border pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  <span>Roadmap execution</span>
                  <span className="text-foreground">
                    {execution.summary.completed}/{execution.summary.required} required ·{" "}
                    {execution.summary.completionPct}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-primary transition-[width]"
                    style={{ width: `${execution.summary.completionPct}%` }}
                  />
                </div>
              </div>
            )}
            {scoreValue && (
              <p className="mt-4 border-t border-border pt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Latest daily score · <span className="text-foreground">{scoreValue}</span>
              </p>
            )}
          </section>

          <DashboardHabits habits={habits} onToggle={toggleToday} />
          <RecentActivityPanel
            habits={habits}
            sessions={sessions}
            outstand={outstand}
            dailyScore={log?.score ?? null}
          />
        </main>
      </div>
    </MotionConfig>
  );
}
