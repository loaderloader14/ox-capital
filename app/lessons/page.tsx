"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";

type Lesson = { id: string; title: string; summary: string | null; position: number };

function List() {
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase
      .from("lessons")
      .select("id,title,summary,position")
      .eq("published", true)
      .order("position", { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError("Could not load the lessons. Please try again.");
        else setLessons((data as Lesson[]) || []);
      });
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="font-display text-3xl font-semibold text-[#f4de9c]">Lessons</h1>
      {error && <p className="mt-6 text-red-400">{error}</p>}
      {!error && lessons === null && <p className="mt-6 text-[#b9a778]">Loading...</p>}
      {lessons && lessons.length === 0 && <p className="mt-6 text-[#b9a778]">No lessons yet. Please check back soon.</p>}
      <div className="mt-8 space-y-4">
        {lessons?.map((l, i) => (
          <Link key={l.id} href={"/lessons/" + l.id} className="block rounded-2xl border border-[#d8b259]/30 bg-black/60 p-6 hover:border-[#f4de9c]/70">
            <div className="text-xs uppercase tracking-[.2em] text-[#b9a778]">Lesson {i + 1}</div>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#f4de9c]">{l.title}</h2>
            {l.summary && <p className="mt-2 text-sm leading-6">{l.summary}</p>}
          </Link>
        ))}
      </div>
    </main>
  );
}

export default function LessonsPage() {
  return <Gate>{() => <List />}</Gate>;
}
