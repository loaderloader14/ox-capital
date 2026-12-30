"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import VaultGate from "@/app/components/VaultGate";
import { supabase } from "@/app/lib/supabase";
import { lessonThumb } from "@/app/lib/lessonThumb";

type Lesson = {
  id: string;
  title: string;
  summary: string | null;
  position: number;
  category: string | null;
  thumbnail_url: string | null;
  video_url: string | null;
};

function List() {
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [error, setError] = useState("");
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");

  useEffect(() => {
    supabase
      .from("lessons")
      .select("id,title,summary,position,category,thumbnail_url,video_url")
      .eq("published", true)
      .order("position", { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError("Could not load the lessons. Please try again.");
        else setLessons((data as Lesson[]) || []);
      });
  }, []);

  const cats = useMemo(() => {
    const set = new Set<string>();
    (lessons || []).forEach((l) => l.category && set.add(l.category));
    return ["All", ...Array.from(set)];
  }, [lessons]);

  const shown = (lessons || []).filter((l) => {
    if (cat !== "All" && l.category !== cat) return false;
    const t = q.trim().toLowerCase();
    if (!t) return true;
    return (l.title + " " + (l.summary || "")).toLowerCase().includes(t);
  });

  return (
    <main className="mx-auto max-w-6xl px-5 py-14 md:px-8">
      <Link href="/members" className="inline-block py-3 text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Members Vault</Link>
      <div className="eyebrow mt-4">Members Vault</div>
      <h1 className="font-display gold-text mt-2 text-4xl font-semibold">Lessons</h1>
      <div className="rule mt-6 !mx-0" aria-hidden="true" />

      {lessons && lessons.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={"rounded-full border px-4 py-1.5 text-sm transition " + (cat === c ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/40 text-[#ebdcb4] hover:border-[#f4de9c]")}
            >
              {c}
            </button>
          ))}
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search lessons" aria-label="Search lessons" className="field !mt-0 ml-auto !w-full sm:!w-64" />
        </div>
      )}

      {error && <p className="mt-6 text-red-400">{error}</p>}
      {!error && lessons === null && <p className="mt-6 text-[#b9a778]">Loading...</p>}
      {lessons && lessons.length === 0 && <p className="mt-6 text-[#b9a778]">No lessons yet. Please check back soon.</p>}
      {lessons && lessons.length > 0 && shown.length === 0 && <p className="mt-6 text-[#b9a778]">No lessons match that search.</p>}

      <div className="mt-8 grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-4">
        {shown.map((l) => {
          const thumb = lessonThumb(l.thumbnail_url, l.video_url);
          return (
            <Link key={l.id} href={"/lessons/" + l.id} className="card lift block overflow-hidden">
              <div className={"relative w-full bg-black/60 " + (l.thumbnail_url ? "aspect-[3/4]" : "aspect-video")}>
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb} alt="" className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/emblem.png" alt="" width={110} height={91} className="h-16 w-auto opacity-50" />
                  </div>
                )}
                {l.category && (
                  <span className="absolute left-3 top-3 rounded-full bg-black/75 px-3 py-1 text-[11px] uppercase tracking-[.16em] text-[#f4de9c]">{l.category}</span>
                )}
              </div>
              <div className="p-4 sm:p-5">
                <h2 className="font-display text-lg font-semibold leading-snug sm:text-xl text-[#f4de9c]">{l.title}</h2>
                {l.summary && <p className="mt-2 text-sm leading-6">{l.summary}</p>}
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}

export default function LessonsPage() {
  return <VaultGate>{() => <List />}</VaultGate>;
}
