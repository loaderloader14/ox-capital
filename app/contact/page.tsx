"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";
import { fixUrl } from "@/app/lib/fixUrl";

export default function ContactPage() {
  const [tg, setTg] = useState("https://t.me/OX_CAPITAL_SUPPORT");
  const [f, setF] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "contact_telegram_link")
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value) setTg(fixUrl(data.value));
      });
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    const { error } = await supabase.from("contact_messages").insert({
      name: f.name.trim(),
      email: f.email.trim(),
      subject: f.subject.trim() || null,
      message: f.message.trim(),
    });
    setBusy(false);
    if (error) return setErr("Sorry, we could not send that. Please try again.");
    setDone(true);
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-14 md:px-8">
      <div className="text-center">
        <div className="eyebrow">Get in touch</div>
        <h1 className="font-display gold-text mt-2 text-4xl font-semibold md:text-5xl">Contact us</h1>
        <div className="rule mt-6" aria-hidden="true" />
        <p className="mx-auto mt-6 max-w-[52ch] text-lg leading-8">Have a question about membership, the lessons or the Ox Vault? Send us a message and we will get back to you.</p>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-5">
        <div className="card p-8 md:col-span-3">
          {done ? (
            <p className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4 text-emerald-200">Thank you. Your message has been sent and we will reply soon.</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <label className="block text-sm">Your name<input value={f.name} onChange={set("name")} required maxLength={120} className="field" /></label>
              <label className="block text-sm">Email<input type="email" value={f.email} onChange={set("email")} required maxLength={200} className="field" /></label>
              <label className="block text-sm">Subject<input value={f.subject} onChange={set("subject")} maxLength={200} className="field" /></label>
              <label className="block text-sm">Message<textarea value={f.message} onChange={set("message")} required rows={6} maxLength={4000} className="field" /></label>
              {err && <p className="text-sm text-red-400">{err}</p>}
              <button type="submit" disabled={busy} className="btn btn-gold">{busy ? "Sending..." : "Send message"}</button>
            </form>
          )}
        </div>

        <div className="space-y-6 md:col-span-2">
          <div className="card p-7">
            <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Telegram</h2>
            <p className="mt-2 text-sm leading-6">Prefer to chat? Message us directly on Telegram.</p>
            {tg ? (
              <a href={tg} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-4">Message us on Telegram</a>
            ) : (
              <p className="mt-4 inline-block rounded-full border border-[#d8b259]/50 px-4 py-1 text-xs uppercase tracking-[.2em] text-[#d8b259]">Coming soon</p>
            )}
          </div>
          <div className="card p-7">
            <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">For groups</h2>
            <p className="mt-2 text-sm leading-6">Want to grow your own community? Look at the Ox Vault Package.</p>
            <Link href="/vault" className="btn btn-ghost mt-4">Ox Vault</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
