"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PartnerGate from "@/app/components/PartnerGate";
import SocialGrowth from "@/app/components/SocialGrowth";
import GroupSignals from "@/app/components/GroupSignals";
import BrokerLink from "@/app/components/BrokerLink";
import { supabase } from "@/app/lib/supabase";
import type { Partner } from "@/app/lib/usePartnerAccess";

type Item = { id: string; title: string; description: string | null; category: string; url: string | null; thumbnail_url: string | null; position: number };

const SECTIONS = [
  { key: "guide", title: "Business guides", blurb: "Playbooks, content ideas, branding and social media help.", action: "Open" },
  { key: "download", title: "Downloads", blurb: "Files, templates and brand material to keep.", action: "Download" },
  { key: "signals", title: "Group signals", blurb: "Signals and trade ideas for your group.", action: "Open" },
  { key: "recording", title: "Recorded calls", blurb: "Replays of partner calls and training.", action: "Watch" },
];

const MENU = [{ key: "overview", title: "Overview" }, { key: "social", title: "Social growth" }, { key: "broker", title: "Introducing Broker" }, { key: "dual", title: "Dual Posting" }, ...SECTIONS.map((s) => ({ key: s.key, title: s.title }))];

const STATUS: Record<string, { label: string; cls: string }> = {
  not_started: { label: "Not started yet", cls: "border-[#d8b259]/40 text-[#b9a778]" },
  in_progress: { label: "Being built", cls: "border-amber-300/60 text-amber-200" },
  live: { label: "Live", cls: "border-emerald-400/60 text-emerald-300" },
};

function Badge({ status, notStartedLabel }: { status: string; notStartedLabel?: string }) {
  const s = STATUS[status] || STATUS.not_started;
  const label = status === "not_started" && notStartedLabel ? notStartedLabel : s.label;
  return <span className={"inline-block rounded-full border px-3 py-1 text-xs uppercase tracking-[.16em] " + s.cls}>{label}</span>;
}

function Overview({ partner }: { partner: Partner | null }) {
  const tg = partner?.manager_telegram || "https://t.me/OX_CAPITAL_SUPPORT";
  return (
    <div>
      <h1 className="font-display gold-text text-4xl font-semibold md:text-5xl">{partner?.business_name ? "Welcome, " + partner.business_name : "Welcome, partner"}</h1>
      <div className="rule mt-5 !mx-0" aria-hidden="true" />
      <p className="mt-4 max-w-[62ch] text-base leading-7">This is your Ox Vault area. See how your setup is going, reach your account manager and use the business resources.</p>
      {!partner && <p className="mt-4 rounded-xl border border-[#d8b259]/30 p-4 text-sm text-[#b9a778]">You are viewing this as an admin. Each partner sees their own website, bot and account manager details here, which you set in Admin: Ox Vault partners.</p>}

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Your website</h2>
          <div className="mt-3"><Badge status={partner?.website_status || "not_started"} notStartedLabel="Locked until 50 clients are under you" /></div>
          <p className="mt-3 text-sm leading-6">A professional site for your community, built on the same design as ours.</p>
          {partner?.website_url && <a href={partner.website_url} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-4 !min-h-[44px]">Open your website</a>}
        </div>
        <div className="card p-6">
          <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Your bot</h2>
          <div className="mt-3"><Badge status={partner?.bot_status || "not_started"} /></div>
          <p className="mt-3 text-sm leading-6">A bot for your group, set up for you.</p>
          {partner?.bot_url && <a href={partner.bot_url} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-4 !min-h-[44px]">Open your bot</a>}
        </div>
        <div className="card p-6">
          <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Your account manager</h2>
          <p className="mt-3 text-base text-[#ebdcb4]">{partner?.manager_name || "Being assigned"}</p>
          <p className="mt-2 text-sm leading-6">One person to guide you and answer your questions.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={tg} target="_blank" rel="noopener noreferrer" className="btn btn-gold !min-h-[44px]">Message on Telegram</a>
            <Link href="/contact" className="btn btn-ghost !min-h-[44px]">Contact form</Link>
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Your group signals</h2>
          <p className="mt-3 text-sm leading-6">Signals and trade ideas for your group.</p>
          {partner?.signals_url ? (
            <a href={partner.signals_url} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-4 !min-h-[44px]">Open your signals</a>
          ) : (
            <p className="mt-4 inline-block rounded-full border border-[#d8b259]/50 px-4 py-1 text-xs uppercase tracking-[.2em] text-[#d8b259]">Link coming soon</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Area({ partner, userId }: { partner: Partner | null; userId: string }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    supabase
      .from("partner_items")
      .select("id,title,description,category,url,thumbnail_url,position")
      .eq("published", true)
      .order("position", { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError("Could not load your resources. Please try again.");
        else setItems((data as Item[]) || []);
      });
  }, []);

  const sec = tab === "signals" ? undefined : SECTIONS.find((s) => s.key === tab);
  const list = (items || []).filter((i) => i.category === tab);

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 md:px-8">
      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ox-vault.png" alt="Ox Vault, Business Builder Package" width={1000} height={1000} className="mx-auto h-auto w-[min(260px,65vw)]" />
        <p className="eyebrow mt-3">Partner area</p>
      </div>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Ox Vault partner menu" className="min-w-0 md:sticky md:top-24 md:self-start">
          <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 md:flex-col md:gap-1 md:overflow-visible md:pb-0">
            {MENU.map((m) => (
              <li key={m.key} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setTab(m.key)}
                  aria-current={tab === m.key ? "page" : undefined}
                  className={"w-full whitespace-nowrap rounded-xl border px-4 py-3 text-left text-sm transition " + (tab === m.key ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/25 text-[#ebdcb4] hover:border-[#f4de9c]/70 hover:text-[#f4de9c]")}
                >
                  {m.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          {tab === "overview" && <Overview partner={partner} />}
          {tab === "social" && <SocialGrowth userId={userId} />}
          {tab === "signals" && <GroupSignals userId={userId} />}
          {tab === "broker" && <BrokerLink partner={partner} userId={userId} />}
          {tab === "dual" && (
            <section>
              <h2 className="font-display text-3xl font-semibold text-[#f4de9c]">Dual Posting</h2>
              <p className="mt-1 text-sm text-[#b9a778]">Post once and share to Instagram and TikTok together.</p>
              <div className="rule mt-4 !mx-0" aria-hidden="true" />
              <div className="card mt-6 p-6">
                <span className="inline-block rounded-full border border-[#d8b259]/40 px-3 py-1 text-xs uppercase tracking-[.16em] text-[#b9a778]">Coming soon</span>
                <p className="mt-4 text-sm leading-6">Soon you will be able to upload one video here, write one caption, and send it to Instagram and TikTok at the same time.</p>
              </div>
            </section>
          )}
          {sec && (
            <section>
              <h2 className="font-display text-3xl font-semibold text-[#f4de9c]">{sec.title}</h2>
              <p className="mt-1 text-sm text-[#b9a778]">{sec.blurb}</p>
              <div className="rule mt-4 !mx-0" aria-hidden="true" />
              {error && <p className="mt-6 text-red-400">{error}</p>}
              {!error && items === null && <p className="mt-6 text-[#b9a778]">Loading...</p>}
              {items && list.length === 0 && <p className="mt-5 text-sm text-[#b9a778]">Coming soon.</p>}
              {list.length > 0 && (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {list.map((i) => (
                    <div key={i.id} className="card flex flex-col overflow-hidden">
                      {i.thumbnail_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={i.thumbnail_url} alt="" className="aspect-video w-full object-cover" loading="lazy" />
                      )}
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-display text-xl font-semibold text-[#f4de9c]">{i.title}</h3>
                        {i.description && <p className="mt-2 text-sm leading-6">{i.description}</p>}
                        <div className="mt-auto pt-4">
                          {i.url ? (
                            <a href={i.url} {...(/^\/(?!.*\.[a-z0-9]{2,5}($|\?))/i.test(i.url) ? {} : { target: "_blank", rel: "noopener noreferrer" })} className="btn btn-gold !min-h-[44px]">{sec.action}</a>
                          ) : (
                            <span className="text-xs uppercase tracking-[.2em] text-[#b9a778]">Coming soon</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

export default function PartnerPage() {
  return <PartnerGate>{(s, partner) => <Area partner={partner} userId={s.user.id} />}</PartnerGate>;
}
