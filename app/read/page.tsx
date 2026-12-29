"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import VaultGate from "@/app/components/VaultGate";
import { supabase } from "@/app/lib/supabase";

function safeBook(v: string | null): string | null {
  if (!v) return null;
  if (!v.startsWith("/books/") || v.includes("..") || v.includes("//") || v.includes("\\")) return null;
  return v;
}

function Reader({ book, title, userId }: { book: string; title: string; userId: string }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef("");

  useEffect(() => {
    supabase
      .from("book_notes")
      .select("content")
      .eq("user_id", userId)
      .eq("book", book)
      .maybeSingle()
      .then(({ data }) => {
        const c = (data?.content as string | undefined) || "";
        latest.current = c;
        setText(c);
        setLoaded(true);
      });
  }, [userId, book]);

  const save = useCallback(async () => {
    setStatus("saving");
    const { error } = await supabase
      .from("book_notes")
      .upsert({ user_id: userId, book, content: latest.current, updated_at: new Date().toISOString() }, { onConflict: "user_id,book" });
    setStatus(error ? "error" : "saved");
  }, [userId, book]);

  function change(v: string) {
    setText(v);
    latest.current = v;
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(save, 900);
  }

  useEffect(() => {
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
        save();
      }
    };
  }, [save]);

  function download() {
    const blob = new Blob([title + "\n\n" + text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (title || "notes").replace(/[^\w -]+/g, "").trim().replace(/\s+/g, "-") + "-notes.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const label = status === "saving" ? "Saving..." : status === "saved" ? "Saved" : status === "error" ? "Could not save. Check your connection." : "";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#050403]">
      <div className="flex items-center justify-between gap-3 border-b border-[#d8b259]/25 px-4 py-2.5">
        <Link href="/lessons" className="shrink-0 text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Back</Link>
        <p className="min-w-0 truncate text-sm text-[#ebdcb4]">{title}</p>
        <button type="button" onClick={() => setOpen((o) => !o)} className={"btn shrink-0 !px-4 !py-2 text-sm " + (open ? "btn-ghost" : "btn-gold")}>
          {open ? "Close notes" : "Notes"}
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <iframe src={book} title={title} className="min-h-0 w-full flex-1 border-0 bg-black" />
        {open && (
          <aside className="flex h-[48%] shrink-0 flex-col border-t border-[#d8b259]/25 bg-[#0b0905] p-4 md:h-auto md:w-[360px] md:border-l md:border-t-0">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display gold-text text-xl font-semibold">My notes</h2>
              <span className="text-xs text-[#b9a778]">{label}</span>
            </div>
            <textarea
              dir="auto"
              value={text}
              disabled={!loaded}
              onChange={(e) => change(e.target.value)}
              placeholder={loaded ? "Write your notes for this book here. They save by themselves and only you can see them." : "Loading..."}
              className="field min-h-0 w-full flex-1 resize-none text-base leading-7"
            />
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-[#b9a778]">Private to your account.</p>
              <button type="button" onClick={download} disabled={!text} className="text-sm text-[#f4de9c] underline-offset-4 hover:underline disabled:opacity-40">Download notes</button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function Inner() {
  const sp = useSearchParams();
  const book = safeBook(sp.get("file"));
  const title = (sp.get("title") || "Ox Capital book").slice(0, 120);
  if (!book) return <p className="px-6 py-16 text-center">This book could not be found.</p>;
  return <VaultGate>{(s) => <Reader book={book} title={title} userId={s.user.id} />}</VaultGate>;
}

export default function ReadPage() {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-center text-[#b9a778]">Loading...</p>}>
      <Inner />
    </Suspense>
  );
}
