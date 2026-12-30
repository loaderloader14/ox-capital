"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import NextCalls from "@/app/components/NextCalls";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";
import { fixUrl } from "@/app/lib/fixUrl";

type Ev = { id: string; title: string; location: string | null; starts_at: string; details: string | null };

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#d8b259" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Cards({ userId, email }: { userId: string; email: string }) {
  const isAdmin = useIsAdmin(userId);
  const [links, setLinks] = useState<Record<string, string>>({});
  const [events, setEvents] = useState<Ev[]>([]);

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key,value")
      .then(({ data }) => {
        const m: Record<string, string> = {};
        (data || []).forEach((r: { key: string; value: string }) => (m[r.key] = r.value));
        setLinks(m);
      });
    supabase
      .from("events")
      .select("id,title,location,starts_at,details")
      .gte("starts_at", new Date().toISOString())
      .order("starts_at", { ascending: true })
      .limit(5)
      .then(({ data }) => setEvents((data as Ev[]) || []));
  }, []);

  const signals = fixUrl(links["signals_telegram_link"]);

  return (
    <main className="mx-auto max-w-5xl px-5 py-14">
      <div className="eyebrow">Members&rsquo; area</div>
      <h1 className="font-display gold-text mt-2 text-4xl font-semibold">Welcome</h1>
      <p className="mt-2 text-sm text-[#b9a778]">{email}</p>
      <div className="rule mt-6 !mx-0" aria-hidden="true" />

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="card p-8">
          <Icon d="M3 7h12a2 2 0 012 2v6a2 2 0 01-2 2H3zM17 10l4-2v8l-4-2" />
          <h2 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">Live Google Meet calls</h2>
          <NextCalls zoomLink={links["zoom_link"] || ""} />
        </div>

        <div className="card p-8">
          <Icon d="M3 11l18-8-8 18-2-8-8-2z" />
          <h2 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">Trading signals</h2>
          <p className="mt-2 text-sm leading-6">Our trade ideas are sent to a private Telegram channel for members.</p>
          {signals ? (
            <a href={signals} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-5 !min-h-[44px]">Open the signals channel</a>
          ) : (
            <p className="mt-4 inline-block rounded-full border border-[#d8b259]/50 px-4 py-1 text-xs uppercase tracking-[.2em] text-[#d8b259]">Invite link coming soon</p>
          )}
        </div>

        <Link href="/members" className="card lift block p-8">
          <Icon d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5v-12zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5v-12z" />
          <h2 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">Members Vault</h2>
          <p className="mt-2 text-sm leading-6">Lessons, guides, recorded calls, tools, tips and bonus content. Access is by approval.</p>
        </Link>

        <div className="card p-8">
          <Icon d="M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 11a4 4 0 100-8 4 4 0 000 8z" />
          <h2 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">In-person lessons</h2>
          {events.length === 0 ? (
            <p className="mt-2 text-sm leading-6 text-[#b9a778]">Lessons run around the UK. New dates will appear here.</p>
          ) : (
            <ul className="mt-3 space-y-3 text-sm">
              {events.map((e) => (
                <li key={e.id}>
                  <div className="font-semibold text-[#f4de9c]">{e.title}</div>
                  <div className="text-[#b9a778]">{new Date(e.starts_at).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" })}{e.location ? " \u00b7 " + e.location : ""}</div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-8">
          <div className="flex items-start justify-between gap-4">
            <Icon d="M7 7h11l-3-3M17 17H6l3 3" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/moneta-logo.jpg" alt="Moneta Markets" width={617} height={513} className="h-16 w-auto rounded-xl border border-[#d8b259]/30" />
          </div>
          <h2 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">Auto copying</h2>
          <p className="mt-2 text-sm leading-6 text-[#b9a778]">Connect your Moneta Markets copy trading account through our private link to copy trades. Please view the set up guide to ensure you set it up and use the correct account before starting.</p>
          {(() => {
            const ok = (u?: string) => !!fixUrl(u);
            const guide = ok(links.auto_copy_guide_url);
            const start = ok(links.auto_copy_url);
            if (!guide && !start) return <p className="mt-4 inline-block rounded-full border border-[#d8b259]/50 px-3 py-1 text-xs uppercase tracking-[.2em] text-[#d8b259]">Coming soon</p>;
            return (
              <div className="mt-5 flex flex-wrap gap-3">
                {guide && <a href={fixUrl(links.auto_copy_guide_url)} target="_blank" rel="noopener noreferrer" className="btn btn-gold !min-h-[44px]">Set up guide</a>}
                {start && <a href={fixUrl(links.auto_copy_url)} target="_blank" rel="noopener noreferrer" className="btn btn-gold !min-h-[44px]">Start copying</a>}
              </div>
            );
          })()}
        </div>

        <Link href="/vault" className="card lift block p-8">
          <Icon d="M12 2l3 6 6 .9-4.5 4.4 1 6.2L12 16.5 6.5 19.5l1-6.2L3 8.9 9 8z" />
          <h2 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">Ox Vault Package</h2>
          <p className="mt-2 text-sm leading-6">Know a group or community that wants to grow? Tell them about the Vault.</p>
        </Link>

        <Link href="/partner" className="card lift block p-8">
          <Icon d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6" />
          <h2 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">Ox Vault partner area</h2>
          <p className="mt-2 text-sm leading-6">For businesses and groups on the Ox Vault Package. Your setup, account manager and resources.</p>
        </Link>
      </div>

      {isAdmin && (
        <>
          <h2 className="font-display mt-14 text-2xl font-semibold text-[#f4de9c]">Admin</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Link href="/admin/members" className="card lift block border-[#f4de9c]/50 p-6">
              <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Vault members</h3>
              <p className="mt-1 text-sm">Approve or pause access.</p>
            </Link>
            <Link href="/admin/partners" className="card lift block border-[#f4de9c]/50 p-6">
              <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Ox Vault partners</h3>
              <p className="mt-1 text-sm">Approve partners and set up their details.</p>
            </Link>
            <Link href="/admin/partner-content" className="card lift block border-[#f4de9c]/50 p-6">
              <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Partner content</h3>
              <p className="mt-1 text-sm">Business guides, downloads, signals, calls.</p>
            </Link>
            <Link href="/admin/vault-content" className="card lift block border-[#f4de9c]/50 p-6">
              <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Vault content</h3>
              <p className="mt-1 text-sm">Downloads, recordings, tools, bonus.</p>
            </Link>
            <Link href="/admin/lessons" className="card lift block border-[#f4de9c]/50 p-6">
              <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Lessons</h3>
              <p className="mt-1 text-sm">Add, publish and remove lessons.</p>
            </Link>
            <Link href="/admin/settings" className="card lift block border-[#f4de9c]/50 p-6">
              <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Links and events</h3>
              <p className="mt-1 text-sm">Telegram, Google Meet and in-person dates.</p>
            </Link>
            <Link href="/admin/messages" className="card lift block border-[#f4de9c]/50 p-6">
              <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Contact messages</h3>
              <p className="mt-1 text-sm">Messages from the Contact page.</p>
            </Link>
            <Link href="/admin/vault" className="card lift block border-[#f4de9c]/50 p-6">
              <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Ox Vault applications</h3>
              <p className="mt-1 text-sm">See who has applied.</p>
            </Link>
          </div>
        </>
      )}
    </main>
  );
}

export default function DashboardPage() {
  return <Gate>{(s) => <Cards userId={s.user.id} email={s.user.email || ""} />}</Gate>;
}
