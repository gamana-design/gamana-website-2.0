"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase, SUPABASE_ANON } from "@/lib/supabase";
import ContentEditor from "./ContentEditor";
import ProductEditor from "./ProductEditor";
import TeamEditor from "./TeamEditor";
import OrdersBoard from "./OrdersBoard";

type SessionUser = { email?: string | null };

const TABS = [
  { id: "content", label: "Site content" },
  { id: "products", label: "Products" },
  { id: "team", label: "Team" },
  { id: "orders", label: "Orders" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function AdminApp() {
  const [session, setSession] = useState<SessionUser | null | "loading">("loading");
  const [tab, setTab] = useState<TabId>("content");
  const [email, setEmail] = useState("gamana1026@gmail.com");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!SUPABASE_ANON) {
      setSession(null);
      setLoginError("Supabase anon key is not configured (NEXT_PUBLIC_SUPABASE_ANON_KEY).");
      return;
    }
    const sb = getSupabase();
    sb.auth
      .getSession()
      .then(({ data }) => setSession(data.session?.user ?? null))
      .catch(() => setSession(null));
    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    const { error } = await getSupabase().auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoggingIn(false);
    if (error) setLoginError(error.message);
    setPassword("");
  }

  async function signOut() {
    await getSupabase().auth.signOut();
    setSession(null);
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword.length < 8) {
      setPwMsg("Use at least 8 characters.");
      return;
    }
    const { error } = await getSupabase().auth.updateUser({ password: newPassword });
    if (error) setPwMsg(error.message);
    else {
      setPwMsg("Password updated ✓");
      setNewPassword("");
      setTimeout(() => {
        setShowPasswordChange(false);
        setPwMsg(null);
      }, 1500);
    }
  }

  /* ---------- login screen ---------- */
  if (session === "loading") {
    return (
      <div className="mx-auto max-w-md animate-pulse px-4 py-24">
        <div className="h-8 w-1/2 rounded bg-ink/10" />
        <div className="mt-6 h-40 rounded-2xl bg-ink/10" />
      </div>
    );
  }

  if (session === null) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
        <p className="label mb-2 text-accent-strong">GAMANA studio</p>
        <h1 className="display text-4xl">Owner login</h1>
        <p className="mt-3 text-sm text-fg-muted">
          This panel edits the live site. Sign in with the owner account.
        </p>
        <form onSubmit={signIn} className="card mt-8 space-y-4 p-6">
          <div>
            <label className="input-label" htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div>
            <label className="input-label" htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          {loginError ? (
            <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{loginError}</p>
          ) : null}
          <button type="submit" className="btn-ink w-full" disabled={loggingIn}>
            {loggingIn ? "Signing in…" : "Sign in"}
          </button>
          <p className="text-center text-xs text-fg-muted">
            Public sign-ups are disabled — only the owner account can sign in.
          </p>
        </form>
        <Link href="/" className="mt-6 block text-center text-sm text-fg-muted hover:text-ink">
          ← Back to the store
        </Link>
      </div>
    );
  }

  /* ---------- dashboard ---------- */
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label mb-1 text-accent-strong">GAMANA studio</p>
          <h1 className="display text-3xl sm:text-4xl">Owner panel</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Signed in as {session.email ?? "owner"} · edits go live immediately
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={() => setShowPasswordChange((v) => !v)}
          >
            Change password
          </button>
          <button type="button" className="btn-ink btn-sm" onClick={signOut}>
            Sign out
          </button>
        </div>
      </div>

      {showPasswordChange ? (
        <form onSubmit={changePassword} className="card mt-4 flex flex-wrap items-end gap-3 p-4">
          <div className="flex-1 min-w-56">
            <label className="input-label" htmlFor="new-password">New password</label>
            <input
              id="new-password"
              type="password"
              className="input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
            />
          </div>
          <button type="submit" className="btn-ink btn-sm">Update</button>
          {pwMsg ? <p className="text-sm text-fg">{pwMsg}</p> : null}
        </form>
      ) : null}

      <div className="mt-8 flex gap-2 overflow-x-auto border-b border-ink/10 pb-px">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`-mb-px rounded-t-lg border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              tab === t.id
                ? "border-ember text-ink"
                : "border-transparent text-fg-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "content" ? <ContentEditor /> : null}
        {tab === "products" ? <ProductEditor /> : null}
        {tab === "team" ? <TeamEditor /> : null}
        {tab === "orders" ? <OrdersBoard /> : null}
      </div>
    </div>
  );
}
