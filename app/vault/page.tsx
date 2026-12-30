"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";
import { fixUrl } from "@/app/lib/fixUrl";

const GET = [
  { title: "Your own website", text: "A professional site for your community, built on the same design as ours." },
  { title: "Your own bot", text: "A bot for your group, set up for you." },
  { title: "A dedicated account manager", text: "One person to guide you and answer your questions." },
  { title: "We teach you to teach", text: "Learn how to run lessons and lead your group with confidence." },
  { title: "Content ideas", text: "Fresh ideas so you always know what to post and teach." },
  { title: "Social media promotion help", text: "Help promoting your community and reaching new members." },
  { title: "Branding ideas", text: "Guidance on your name, look and feel." },
  { title: "Support and signals", text: "Ongoing support, plus our trading signals for your members." },
];

function Apply() {
  const [tg, setTg] = useState("https://t.me/OX_CAPITAL_SUPPORT");
  const [f, setF] = useState({ name: "", email: "", group_name: "", group_size: "", links: "", telegram: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "vault_telegram_link")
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
    const { error } = await supabase.from("vault_applications").insert({
      name: f.name.trim(),
      email: f.email.trim(),
      group_name: f.group_name.trim() || null,
      group_size: f.group_size.trim() || null,
      links: f.links.trim() || null,
      telegram: f.telegram.trim() || null,
      message: f.message.trim() || null,
    });
    setBusy(false);
    if (error) return setErr("Sorry, we could not send that. Please try again.");
    setDone(true);
  }

  return (
    <div id="apply" className="card mx-auto mt-14 max-w-2xl scroll-mt-24 p-8 md:p-10">
      <h2 className="font-display gold-text text-3xl font-semibold">Apply for the Ox Vault</h2>
      <p className="mt-2 text-sm text-[#b9a778]">Tell us about you and your group. We will get back to you.</p>
      {done ? (
        <p className="mt-6 rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4 text-emerald-200">Thank you. Your application has been sent and we will be in touch soon.</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm">Your name<input value={f.name} onChange={set("name")} required maxLength={120} className="field" /></label>
          <label className="block text-sm">Email<input type="email" value={f.email} onChange={set("email")} required maxLength={200} className="field" /></label>
          <label className="block text-sm">Name of your group or community (if you have one)<input value={f.group_name} onChange={set("group_name")} maxLength={200} className="field" /></label>
          <label className="block text-sm">Roughly how many members?<input value={f.group_size} onChange={set("group_size")} maxLength={60} className="field" /></label>
          <label className="block text-sm">Links (website, Telegram, Instagram, YouTube)<input value={f.links} onChange={set("links")} maxLength={500} className="field" /></label>
          <label className="block text-sm">Your Telegram username<input value={f.telegram} onChange={set("telegram")} maxLength={100} className="field" /></label>
          <label className="block text-sm">Anything else you would like us to know<textarea value={f.message} onChange={set("message")} rows={4} maxLength={4000} className="field" /></label>
          {err && <p className="text-sm text-red-400">{err}</p>}
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={busy} className="btn btn-gold">{busy ? "Sending..." : "Send application"}</button>
            {tg && (
              <a href={tg} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Message us on Telegram</a>
            )}
          </div>
        </form>
      )}
      {done && tg && (
        <a href={tg} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-5">Message us on Telegram</a>
      )}
    </div>
  );
}

export default function VaultPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-14 md:px-8">
      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ox-vault.png" alt="Ox Vault, Business Builder Package: a golden bull inside a vault door" width={1000} height={1000} className="mx-auto h-auto w-[min(440px,86vw)]" />
        <div className="eyebrow mt-4">For groups and communities</div>
        <h1 className="font-display gold-text mt-2 text-[clamp(30px,4.5vw,50px)] font-semibold">Build your own business with Ox Vault</h1>
        <div className="rule mt-6" aria-hidden="true" />
        <p className="mx-auto mt-6 max-w-[56ch] text-lg leading-8">
          Grow your own community and your own business with Ox Capital behind you. We give you the tools, the training and the support.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <a href="#apply" className="btn btn-gold">Apply now</a>
          <Link href="/partner" className="btn btn-ghost">Partner login</Link>
        </div>
      </div>

      <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {GET.map((g, i) => (
          <div key={g.title} className="card lift p-7">
            <div className="font-display gold-text text-4xl font-bold">{String(i + 1).padStart(2, "0")}</div>
            <h3 className="font-display mt-2 text-xl font-semibold text-[#f4de9c]">{g.title}</h3>
            <p className="mt-2 text-sm leading-6">{g.text}</p>
          </div>
        ))}
      </div>

      <Apply />

      <p className="mt-10 text-center text-xs text-[#b9a778]">
        Trading carries a high level of risk. Nothing here is financial advice. <Link href="/risk-warning" className="inline-block py-2 underline">Read the risk warning</Link>.
      </p>
    </main>
  );
}
