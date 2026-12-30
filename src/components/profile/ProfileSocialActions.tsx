import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Camera,
  Check,
  Edit3,
  MessageCircle,
  Search,
  UserPlus,
  X,
  Copy,
  Bell,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useProfileState } from "@/hooks/use-profile-state";

type Profile = {
  id: string;
  display_name: string | null;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
};
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const personName = (profile: Profile) =>
  profile.display_name ||
  profile.full_name ||
  (profile.username ? `@${profile.username}` : "OUTSTAND user");

export function ProfileSocialActions() {
  const state = useProfileState();
  const {
    profile,
    user,
    isEditing,
    setIsEditing,
    draftName,
    setDraftName,
    draftBio,
    setDraftBio,
    draftUsername,
    setDraftUsername,
    isUploading,
    fileInputRef,
    beginEdit,
    saveProfile,
    handleAvatarUpload,
  } = state;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Profile[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, []);
  useEffect(() => {
    if (!open || !userId) return;
    const timer = window.setTimeout(async () => {
      const clean = query.trim().replace(/^@/, "");
      if (!clean) {
        setResults([]);
        return;
      }
      const request = uuidPattern.test(clean)
        ? supabase
            .from("profiles")
            .select("id,display_name,full_name,username,avatar_url")
            .eq("id", clean)
            .neq("id", userId)
            .limit(8)
        : supabase
            .from("profiles")
            .select("id,display_name,full_name,username,avatar_url")
            .or(
              `username.ilike.%${clean}%,display_name.ilike.%${clean}%,full_name.ilike.%${clean}%`,
            )
            .neq("id", userId)
            .limit(8);
      const { data, error } = await request;
      if (error) {
        toast.error("Could not search users.");
        setResults([]);
        return;
      }
      setResults(data || []);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [open, query, userId]);
  const sendFriendRequest = async (target: Profile) => {
    if (!userId || busy) return;
    setBusy(target.id);
    const { error } = await supabase.rpc("send_friend_request", { target_user: target.id });
    if (error)
      toast.error(
        error.message?.includes("Already friends")
          ? "You're already friends."
          : "Could not send friend request.",
      );
    else {
      toast.success(`Friend request sent to ${personName(target)}`);
      setResults((current) => current.filter((p) => p.id !== target.id));
    }
    setBusy(null);
  };
  const uid = (user?.id || "").slice(-8).toUpperCase();
  const actionBox =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-white/[0.09] bg-white/[0.035] px-4 py-2.5 text-xs font-black text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/25 hover:bg-cyan-300/[0.07] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60";
  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 px-4 pb-24 pt-6 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-white/[0.035] p-5 shadow-2xl backdrop-blur-2xl transition-all duration-300 hover:border-white/[0.12] sm:p-7 lg:p-8">
        <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || !user}
              className="group relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-950 text-3xl font-black text-cyan-200 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/30 hover:shadow-cyan-300/10 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60"
            >
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Profile avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                (state.name || "U").slice(0, 1).toUpperCase()
              )}
              <span className="absolute inset-0 grid place-items-center bg-black/55 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <Camera className="h-5 w-5" />
              </span>
              <span className="absolute bottom-2 right-2 h-3.5 w-3.5 rounded-full border-2 border-slate-950 bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.7)]" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-[.22em] text-cyan-300">
                OUTSTAND profile
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-[-.04em] text-white sm:text-4xl">
                {state.name}
              </h1>
              {profile?.username && (
                <p className="mt-1 text-sm font-semibold text-cyan-200/70">@{profile.username}</p>
              )}
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                {profile?.bio || "Your identity, progress and social presence in one place."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/15 px-3 py-2 text-[10px] font-bold text-slate-400">
                  <Copy className="h-3.5 w-3.5 text-cyan-300" /> UID · #{uid || "--------"}
                </span>
                <span className="inline-flex items-center gap-2 rounded-xl border border-violet-300/10 bg-violet-300/[0.04] px-3 py-2 text-[10px] font-bold text-violet-200">
                  <Sparkles className="h-3.5 w-3.5" /> {state.xp.toLocaleString()} XP
                </span>
              </div>
            </div>
          </div>
          <div className="grid gap-2 sm:flex sm:flex-wrap lg:w-[430px] lg:justify-end">
            <button
              type="button"
              onClick={beginEdit}
              className={`${actionBox} border-cyan-300/15 bg-cyan-300/[0.06]`}
            >
              <Edit3 className="h-4 w-4 text-cyan-300" /> Edit profile
            </button>
            <Link to="/friends" className={actionBox}>
              <Bell className="h-4 w-4 text-cyan-300" /> Friend requests
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={`${actionBox} border-cyan-300/20 bg-cyan-300 text-slate-950 hover:bg-cyan-200 hover:text-slate-950`}
            >
              <UserPlus className="h-4 w-4" /> Add friends
            </button>
            <Link to="/chat" className={actionBox}>
              <MessageCircle className="h-4 w-4 text-cyan-300" /> Messages
            </Link>
          </div>
        </div>
      </section>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Level" value={String(state.level)} detail={`${state.pct}% to next`} />
        <Metric label="XP" value={state.xp.toLocaleString()} detail="earned" />
        <Metric label="Best streak" value={`${state.bestStreak}d`} detail="personal best" />
        <Metric label="Focus" value={`${state.stats.focusMinutes}m`} detail="completed" />
      </section>
      {isEditing && (
        <section className="rounded-[2rem] border border-cyan-300/15 bg-cyan-300/[0.025] p-5 shadow-2xl animate-in fade-in-0 slide-in-from-top-2 duration-300 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-cyan-300">
                Profile settings
              </p>
              <h2 className="mt-2 text-xl font-black text-white">Keep it clear.</h2>
              <p className="mt-1 text-sm text-slate-500">
                Update the details people should actually see.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-500 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.06] hover:text-white"
              aria-label="Close profile editor"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="block text-[10px] font-black uppercase tracking-[.18em] text-slate-600">
                Display name
              </span>
              <input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={80}
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-cyan-300/40"
              />
            </label>
            <label className="block">
              <span className="block text-[10px] font-black uppercase tracking-[.18em] text-slate-600">
                Username
              </span>
              <input
                value={draftUsername}
                onChange={(e) => setDraftUsername(e.target.value)}
                maxLength={24}
                placeholder="@username"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-cyan-300/40"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="block text-[10px] font-black uppercase tracking-[.18em] text-slate-600">
                Bio
              </span>
              <textarea
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                maxLength={240}
                rows={3}
                placeholder="A short line about what you're working toward…"
                className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm leading-6 text-white outline-none focus:border-cyan-300/40"
              />
              <span className="mt-1 block text-right text-[10px] text-slate-700">
                {draftBio.length}/240
              </span>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setIsEditing(false)} className={actionBox}>
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void saveProfile()}
              className={`${actionBox} border-cyan-300/20 bg-cyan-300 text-slate-950 hover:bg-cyan-200 hover:text-slate-950`}
            >
              <Check className="h-4 w-4" /> Save changes
            </button>
          </div>
        </section>
      )}
      <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
        <section className="rounded-[2rem] border border-white/[0.08] bg-white/[0.025] p-5 shadow-2xl backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.12] sm:p-6">
          <p className="text-[10px] font-black uppercase tracking-[.22em] text-slate-500">
            Social profile
          </p>
          <h2 className="mt-2 text-xl font-black text-white">Connect with your people</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Find friends, send requests, and keep your OUTSTAND circle active.
          </p>
          <div className="mt-5 grid gap-2">
            <Link to="/friends" className={actionBox}>
              <Bell className="h-4 w-4 text-cyan-300" /> Open friends
            </Link>
            <Link to="/chat" className={actionBox}>
              <MessageCircle className="h-4 w-4 text-cyan-300" /> Open messages
            </Link>
          </div>
        </section>
        <section className="rounded-[2rem] border border-white/[0.08] bg-white/[0.025] p-5 shadow-2xl backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.12] sm:p-6">
          <p className="text-[10px] font-black uppercase tracking-[.22em] text-slate-500">
            Your progress
          </p>
          <h2 className="mt-2 text-xl font-black text-white">What your profile says</h2>
          <div className="mt-5 grid gap-2">
            <Insight label="Habits today" value={`${state.stats.habitPct}%`} />
            <Insight label="Focus sessions" value={String(state.stats.focusCompleted)} />
            <Insight
              label="30-day rhythm"
              value={state.stats.avg ? `${state.stats.avg}/100` : "Build your baseline"}
            />
          </div>
          <Link
            to="/dopamine"
            className="mt-5 inline-flex items-center gap-2 text-xs font-black text-cyan-300 transition-transform duration-200 hover:translate-x-1 hover:text-cyan-200"
          >
            View full stats <span>→</span>
          </Link>
        </section>
      </div>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md animate-in fade-in-0 duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="friend-search-title"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b1020] shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
              <div>
                <h2 id="friend-search-title" className="text-xl font-black text-white">
                  Find a friend
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Search by name, username, or exact User ID.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                  setResults([]);
                }}
                aria-label="Close friend search"
                className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-500 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.06] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Name, @username, or User ID…"
                  className="w-full rounded-2xl border border-white/10 bg-black/25 py-4 pl-11 pr-4 text-sm font-semibold text-white outline-none placeholder:text-slate-700 focus:border-cyan-300/40"
                />
              </div>
              <div className="mt-4 max-h-[55vh] space-y-2 overflow-y-auto">
                {query.trim() && results.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-600">
                    No users found.
                  </div>
                ) : (
                  results.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/20"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-950 text-sm font-black text-cyan-200">
                          {p.avatar_url ? (
                            <img src={p.avatar_url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            personName(p).slice(0, 1).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-black text-white">{personName(p)}</p>
                          {p.username && (
                            <p className="truncate text-xs text-slate-600">@{p.username}</p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={() => void sendFriendRequest(p)}
                        className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-black text-slate-950 transition hover:bg-cyan-100"
                      >
                        {busy === p.id ? (
                          "Sending…"
                        ) : (
                          <>
                            <UserPlus className="h-3.5 w-3.5" /> Add
                          </>
                        )}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.12]">
      <p className="text-[9px] font-black uppercase tracking-[.18em] text-slate-600">{label}</p>
      <p className="mt-2 text-xl font-black text-white">{value}</p>
      <p className="mt-1 text-[10px] text-slate-500">{detail}</p>
    </div>
  );
}
function Insight({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-black/10 px-3.5 py-3 transition-all duration-200 hover:border-cyan-300/15">
      <span className="text-xs font-bold text-slate-400">{label}</span>
      <span className="text-sm font-black text-white">{value}</span>
    </div>
  );
}
