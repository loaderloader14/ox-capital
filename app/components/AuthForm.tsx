"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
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
        if (err) throw err;
        window.location.href = "/dashboard";
      } else {
        const { data, error: err } = await supabase.auth.signUp({ email: email.trim(), password });
        if (err) throw err;
        if (data.session) {
          window.location.href = "/dashboard";
        } else {
          setNotice("Check your email for a link to confirm your account, then log in.");
        }
      }
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  const input = "mt-1 w-full rounded-lg border border-[#d8b259]/40 bg-black/60 px-4 py-3 text-[#ebdcb4] outline-none focus:border-[#f4de9c]";

  return (
    <main className="mx-auto max-w-md px-5 py-16">
      <div className="rounded-2xl border border-[#d8b259]/30 bg-black/60 p-8">
        <h1 className="font-display text-3xl font-semibold text-[#f4de9c]">{mode === "login" ? "Log in" : "Create your account"}</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm">
            Email
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </label>
          <label className="block text-sm">
            Password
            <input type="password" required autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
          </label>
          {mode === "signup" && (
            <label className="block text-sm">
              Confirm password
              <input type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} />
            </label>
          )}
          {error && <p className="text-sm text-red-400">{error}</p>}
          {notice && <p className="text-sm text-emerald-300">{notice}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-gradient-to-b from-[#f4de9c] to-[#d8b259] px-6 py-3 text-sm font-semibold uppercase tracking-[.14em] text-black disabled:opacity-50"
          >
            {busy ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-[#b9a778]">
          {mode === "login" ? (
            <>New here? <Link href="/signup" className="text-[#f4de9c] underline-offset-4 hover:underline">Create an account</Link></>
          ) : (
            <>Already a member? <Link href="/login" className="text-[#f4de9c] underline-offset-4 hover:underline">Log in</Link></>
          )}
        </p>
      </div>
    </main>
  );
}
