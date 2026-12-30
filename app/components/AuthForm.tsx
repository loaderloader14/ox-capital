"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";

// Where to go after logging in: /dashboard, unless a safe on-site ?next= path was given.
function nextUrl(): string {
  try {
    const n = new URLSearchParams(window.location.search).get("next");
    if (n && n.startsWith("/") && !n.startsWith("//") && !n.includes("\\")) return n;
  } catch {}
  return "/dashboard";
}

const MAX_TRIES = 5;
const WINDOW_MS = 60 * 60 * 1000;

function failKey(email: string) {
  return "ox_login_fails_" + email.trim().toLowerCase();
}

function readFails(email: string): number {
  try {
    const raw = window.localStorage.getItem(failKey(email));
    if (!raw) return 0;
    const v = JSON.parse(raw) as { n: number; t: number };
    if (Date.now() - v.t > WINDOW_MS) return 0;
    return v.n || 0;
  } catch {
    return 0;
  }
}

function writeFails(email: string, n: number) {
  try {
    if (n <= 0) window.localStorage.removeItem(failKey(email));
    else window.localStorage.setItem(failKey(email), JSON.stringify({ n, t: Date.now() }));
  } catch {}
}

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [qs, setQs] = useState("");
  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get("next");
    if (n) setQs("?next=" + encodeURIComponent(n));
  }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");
    if (mode === "signup") {
      if (password.length < 8) return setError("Your password must be at least 8 characters.");
      if (password !== confirm) return setError("The two passwords do not match.");
    }
    setBusy(true);
    try {
      if (mode === "login") {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (err) {
          if (/invalid login credentials/i.test(err.message)) {
            const n = readFails(email) + 1;
            if (n >= MAX_TRIES) {
              writeFails(email, 0);
              await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + "/reset-password" });
              setPassword("");
              setNotice("Too many wrong attempts. We have emailed a link to " + email.trim() + " so you can choose a new password. Check your inbox and your spam folder.");
              setBusy(false);
              return;
            }
            writeFails(email, n);
            const left = MAX_TRIES - n;
            throw new Error("Wrong email or password." + (n >= 3 ? " " + left + (left === 1 ? " try" : " tries") + " left before we email you a link to reset your password." : ""));
          }
          throw err;
        }
        writeFails(email, 0);
        window.location.href = nextUrl();
      } else {
        const { data, error: err } = await supabase.auth.signUp({ email: email.trim(), password });
        if (err) throw err;
        if (data.session) {
          window.location.href = nextUrl();
        } else {
          setNotice("Check your email for a link to confirm your account, then log in.");
        }
      }
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-md px-5 py-14">
      <div className="mb-6 flex justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/emblem.png" alt="Ox Capital" width={132} height={110} className="h-28 w-auto drop-shadow-[0_0_24px_rgba(216,178,89,.3)]" />
      </div>
      <div className="card p-8">
        <h1 className="font-display gold-text text-center text-3xl font-semibold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-2 text-center text-sm text-[#b9a778]">{mode === "login" ? "Log in to your members' area." : "Join to unlock the lessons."}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm">
            Email
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
          </label>
          <label className="block text-sm">
            Password
            <input type="password" required autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
          </label>
          {mode === "signup" && (
            <label className="block text-sm">
              Confirm password
              <input type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="field" />
            </label>
          )}
          {mode === "login" && (
            <p className="-mt-2 text-right text-sm">
              <Link href={"/forgot-password" + (email ? "?email=" + encodeURIComponent(email.trim()) : "")} className="inline-block py-2 text-[#f4de9c] underline-offset-4 hover:underline">Forgot password?</Link>
            </p>
          )}
          {error && <p className="text-sm text-red-400">{error}</p>}
          {notice && <p className="text-sm text-emerald-300">{notice}</p>}
          <button type="submit" disabled={busy} className="btn btn-gold w-full">
            {busy ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-[#b9a778]">
          {mode === "login" ? (
            <>New here? <Link href={"/signup" + qs} className="inline-block py-2 text-[#f4de9c] underline-offset-4 hover:underline">Create an account</Link></>
          ) : (
            <>Already a member? <Link href={"/login" + qs} className="inline-block py-2 text-[#f4de9c] underline-offset-4 hover:underline">Log in</Link></>
          )}
        </p>
      </div>
    </main>
  );
}
