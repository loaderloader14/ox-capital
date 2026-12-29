"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    try {
      const e = new URLSearchParams(window.location.search).get("email");
      if (e) setEmail(e);
    } catch {}
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + "/reset-password" });
      if (err) throw err;
      setSent(true);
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
        <h1 className="font-display gold-text text-center text-3xl font-semibold">Forgot your password?</h1>
        <p className="mt-2 text-center text-sm text-[#b9a778]">Enter your email and we will send you a link to choose a new one.</p>
        {sent ? (
          <p className="mt-6 text-center text-sm leading-6 text-emerald-300">If that email has an account, a reset link is on its way. Check your inbox and your spam folder. The link works once.</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm">
              Email
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
            </label>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button type="submit" disabled={busy} className="btn btn-gold w-full">{busy ? "Please wait..." : "Send reset link"}</button>
          </form>
        )}
        <p className="mt-5 text-center text-sm text-[#b9a778]">
          <Link href="/login" className="text-[#f4de9c] underline-offset-4 hover:underline">Back to log in</Link>
        </p>
      </div>
    </main>
  );
}
