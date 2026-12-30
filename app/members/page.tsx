"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import VaultGate from "@/app/components/VaultGate";
import ProgressionPanel from "@/app/components/ProgressionPanel";
import { supabase } from "@/app/lib/supabase";

type Item = { id: string; title: string; description: string | null; category: string; url: string | null; thumbnail_url: string | null; position: number };

const SECTIONS = [
  { key: "download", title: "Downloads", blurb: "Guides, PDFs and templates to keep.", action: "Download" },
  { key: "recording", title: "Recorded calls", blurb: "Replays of the live Google Meet calls.", action: "Watch" },
  { key: "tool", title: "Tools and resources", blurb: "Helpful tools, links and resources.", action: "Open" },
  { key: "tip", title: "Tips and tricks", blurb: "Short, practical trading tips from the team.", action: "Open" },
  { key: "bonus", title: "Bonus content", blurb: "Extra material just for Vault members.", action: "Open" },
];

const MENU = [
  { key: "progression", title: "Account Progression" },
  ...SECTIONS.map((s) => ({ key: s.key, title: s.title })),
];

function Vault({ userId }: { userId: string }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<string>("progression");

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

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Members Vault menu" className="min-w-0 md:sticky md:top-24 md:self-start">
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
            <li className="shrink-0">
              <Link href="/lessons" className="block whitespace-nowrap rounded-xl border border-[#d8b259]/25 px-4 py-3 text-sm text-[#ebdcb4] transition hover:border-[#f4de9c]/70 hover:text-[#f4de9c]">
                Lessons and guides &rarr;
              </Link>
            </li>
          </ul>
        </nav>

        <div className="min-w-0">
          {tab === "progression" && <ProgressionPanel userId={userId} />}

          {tab !== "progression" && (() => {
            const sec = SECTIONS.find((s) => s.key === tab);
            if (!sec) return null;
            const list = (items || []).filter((i) => i.category === sec.key);
            return (
              <section>
                <h2 className="font-display text-3xl font-semibold text-[#f4de9c]">{sec.title}</h2>
                <p className="mt-1 text-sm text-[#b9a778]">{sec.blurb}</p>
                <div className="rule mt-4 !mx-0" aria-hidden="true" />
                {error && <p className="mt-6 text-red-400">{error}</p>}
                {!error && items === null && <p className="mt-6 text-[#b9a778]">Loading...</p>}
                {items && list.length === 0 && sec.key !== "tool" && <p className="mt-5 text-sm text-[#b9a778]">Coming soon.</p>}
                {(list.length > 0 || sec.key === "tool") && (
                  <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {sec.key === "tool" && (
                      <div className="card flex flex-col overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/journal-card.jpg" alt="" className="aspect-video w-full object-cover" loading="lazy" />
                        <div className="flex flex-1 flex-col p-5">
                          <h3 className="font-display text-xl font-semibold text-[#f4de9c]">My Journal</h3>
                          <p className="mt-2 text-sm leading-6">Your own private trading journal. The same journal opens beside every lesson booklet.</p>
                          <div className="mt-auto pt-4">
                            <Link href="/journal" className="btn btn-gold !min-h-[44px]">Open</Link>
                          </div>
                        </div>
                      </div>
                    )}
                    {list.map((i) => (
                      <div key={i.id} className="card flex flex-col overflow-hidden">
                        {sec.key === "tip" && i.url && /\.mp4($|\?)/i.test(i.url) && (
                          <video src={i.url} poster={i.thumbnail_url || undefined} controls playsInline preload="metadata" controlsList="nodownload" onContextMenu={(e) => e.preventDefault()} className="aspect-[4/5] w-full bg-black object-contain" />
                        )}
                        {i.thumbnail_url && !(sec.key === "tip" && i.url && /\.mp4($|\?)/i.test(i.url)) && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={i.thumbnail_url} alt="" className={sec.key === "recording" ? "h-auto w-full" : "aspect-video w-full object-cover"} loading="lazy" />
                        )}
                        <div className="flex flex-1 flex-col p-5">
                          <h3 className="font-display text-xl font-semibold text-[#f4de9c]">{i.title}</h3>
                          {i.description && <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{i.description}</p>}
                          <div className="mt-auto pt-4">
                            {sec.key === "tip" && (!i.url || /\.mp4($|\?)/i.test(i.url)) ? null : i.url ? (
                              <a href={i.url.startsWith("bunny:") ? "/watch?v=" + i.url.slice(6) : i.url} {...(i.url.startsWith("bunny:") || /^\/(?!.*\.[a-z0-9]{2,5}($|\?))/i.test(i.url) ? {} : { target: "_blank", rel: "noopener noreferrer" })} className="btn btn-gold !min-h-[44px]">{sec.action}</a>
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
          })()}
        </div>
      </div>
    </main>
  );
}

export default function MembersPage() {
  return <VaultGate>{(s) => <Vault userId={s.user.id} />}</VaultGate>;
}
