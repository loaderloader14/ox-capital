"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import VaultGate from "@/app/components/VaultGate";
import Journal from "@/app/components/Journal";

function safeBook(v: string | null): string | null {
  if (!v) return null;
  if (!v.startsWith("/books/") || v.includes("..") || v.includes("//") || v.includes("\\")) return null;
  return v;
}

function Reader({ book, title, userId }: { book: string; title: string; userId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#050403]">
      <div className="flex items-center justify-between gap-3 border-b border-[#d8b259]/25 px-4 py-2">
        <Link href="/lessons" className="inline-flex min-h-[44px] shrink-0 items-center text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Back</Link>
        <p className="min-w-0 truncate text-sm text-[#ebdcb4]">{title}</p>
        <button type="button" onClick={() => setOpen((o) => !o)} className={"btn shrink-0 !min-h-[44px] !px-4 text-sm " + (open ? "btn-ghost" : "btn-gold")}>
          {open ? "Close journal" : "Journal"}
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <iframe src={book} title={title} className="min-h-0 w-full flex-1 border-0 bg-black" />
        {open && (
          <aside className="flex h-[62%] shrink-0 flex-col border-t border-[#d8b259]/25 bg-[#0b0905] p-4 md:h-auto md:w-[380px] md:border-l md:border-t-0">
            <h2 className="font-display gold-text mb-3 text-xl font-semibold">My Journal</h2>
            <div className="min-h-0 flex-1">
              <Journal userId={userId} defaultTitle={title} compact />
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
