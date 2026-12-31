"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";

type Tile = { href: string; title: string; text: string; table: string; col?: string; val?: string; label?: string };

const TILES: Tile[] = [
  { href: "/admin/messages", title: "Messages", text: "Read and answer contact messages", table: "contact_messages", col: "status", val: "new", label: "new" },
  { href: "/admin/members", title: "Approve members", text: "Let people into the Members Vault", table: "vault_members", col: "status", val: "pending", label: "waiting" },
  { href: "/admin/vault", title: "Vault applications", text: "People who applied to the Ox Vault", table: "vault_applications", col: "status", val: "new", label: "new" },
  { href: "/admin/partners", title: "Partners", text: "Approve and edit partner businesses", table: "vault_partners", col: "status", val: "pending", label: "waiting" },
  { href: "/admin/testimonials", title: "Testimonials", text: "Approve member reviews and add ones people sent you", table: "testimonials", col: "approved", val: "false", label: "waiting" },
  { href: "/admin/lessons", title: "Lessons", text: "Add or change lessons", table: "lessons" },
  { href: "/admin/vault-content", title: "Vault content", text: "Add things to the Ox Vault", table: "vault_items" },
  { href: "/admin/partner-content", title: "Partner content", text: "Add things for partners", table: "partner_items" },
  { href: "/admin/broker", title: "Broker stats", text: "Each partner\u2019s broker link and monthly numbers", table: "partner_broker_stats" },
  { href: "/admin/traffic", title: "Website traffic", text: "How many people visit, and which sections they open", table: "page_views" },
  { href: "/admin/settings", title: "Links and events", text: "Change links, calls and events", table: "site_settings" },
];

function Home({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!isAdmin) return;
    TILES.forEach(async (t) => {
      if (!t.col) return;
      const { count } = await supabase.from(t.table).select("*", { count: "exact", head: true }).eq(t.col, t.val!);
      setCounts((c) => ({ ...c, [t.href]: count || 0 }));
    });
  }, [isAdmin]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <Link href="/dashboard" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Dashboard</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin home</h1>
      <p className="mt-2 text-[#b9a778]">Tap a box to do that job.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {TILES.map((t) => {
          const n = counts[t.href] || 0;
          return (
            <Link key={t.href} href={t.href} className="card relative block p-6 transition hover:border-[#f4de9c]">
              {n > 0 && (
                <span className="absolute right-4 top-4 rounded-full bg-[#d8b259] px-3 py-1 text-xs font-semibold text-[#050403]">{n} {t.label}</span>
              )}
              <div className="font-display text-2xl font-semibold text-[#f4de9c]">{t.title}</div>
              <p className="mt-1 text-sm text-[#b9a778]">{t.text}</p>
            </Link>
          );
        })}
      </div>
    </main>
  );
}

export default function AdminHomePage() {
  return <Gate>{(s) => <Home userId={s.user.id} />}</Gate>;
}
