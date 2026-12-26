"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import VaultGate from "@/app/components/VaultGate";
import { supabase } from "@/app/lib/supabase";

type Item = { id: string; title: string; description: string | null; category: string; url: string | null; thumbnail_url: string | null; position: number };

const SECTIONS = [
  { key: "download", title: "Downloads", blurb: "Guides, PDFs and templates to keep.", action: "Download" },
  { key: "recording", title: "Recorded calls", blurb: "Replays of the live Zoom calls.", action: "Watch" },
  { key: "tool", title: "Tools and resources", blurb: "Helpful tools, links and resources.", action: "Open" },
  { key: "bonus", title: "Bonus content", blurb: "Extra material just for Vault members.", action: "Open" },
];

function Vault() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase
      .from("vault_items")
      .select("id,title,description,category,url,thumbnail_url,position")
      .eq("published", true)
      .order("position", { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError("Could not load the Vault. Please try again.");
        else setItems((data as Item[]) || []);
      });
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 md:px-8">
      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/members-vault.webp" alt="Ox Capital Members Vault" width={1000} height={973} className="mx-auto h-auto w-[min(380px,80vw)]" />
        <p className="mx-auto mt-4 max-w-[52ch] text-lg leading-8">Welcome to the Vault. Everything for approved members lives here.</p>
      </div>

      <Link href="/members/progression" className="card lift mt-12 flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#d8b259" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />
        </svg>
        <div className="flex-1">
          <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Account Progression</h2>
          <p className="mt-1 text-sm leading-6">Connect your MT5 account and track your growth with a gold and red profit and loss calendar.</p>
        </div>
        <span className="btn btn-gold">Open</span>
      </Link>

      <Link href="/lessons" className="card lift mt-6 flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#d8b259" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5v-12zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5v-12z" />
        </svg>
        <div className="flex-1">
          <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Lessons and guides</h2>
          <p className="mt-1 text-sm leading-6">Our full lessons library, with every guide, by category.</p>
        </div>
        <span className="btn btn-ghost">Open lessons</span>
      </Link>

      {error && <p className="mt-8 text-red-400">{error}</p>}
      {!error && items === null && <p className="mt-8 text-[#b9a778]">Loading...</p>}

      {items &&
        SECTIONS.map((sec) => {
          const list = items.filter((i) => i.category === sec.key);
          return (
            <section key={sec.key} className="mt-14">
              <h2 className="font-display text-3xl font-semibold text-[#f4de9c]">{sec.title}</h2>
              <p className="mt-1 text-sm text-[#b9a778]">{sec.blurb}</p>
              <div className="rule mt-4 !mx-0" aria-hidden="true" />
              {list.length === 0 ? (
                <p className="mt-5 text-sm text-[#b9a778]">Coming soon.</p>
              ) : (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                            <a href={i.url} target="_blank" rel="noopener noreferrer" className="btn btn-gold !min-h-[44px]">{sec.action}</a>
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
          );
        })}
    </main>
  );
}

export default function MembersPage() {
  return <VaultGate>{() => <Vault />}</VaultGate>;
}
