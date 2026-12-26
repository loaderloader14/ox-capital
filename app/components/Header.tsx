"use client";

import Link from "next/link";
import { supabase } from "@/app/lib/supabase";
import { useSession } from "@/app/lib/useSession";

export default function Header() {
  const { session, loading } = useSession();

  return (
    <header className="flex items-center justify-between gap-4 border-b border-[#d8b259]/20 px-5 py-5 md:px-12">
      <Link href="/" className="font-display text-xl font-bold tracking-[.28em] text-[#f4de9c]">
        OX CAPITAL
      </Link>
      <nav className="flex items-center gap-4 text-xs uppercase tracking-[.14em] md:gap-7 md:text-sm">
        <Link href="/#plans" className="hidden hover:text-[#f4de9c] md:inline">Plans</Link>
        {session ? (
          <>
            <Link href="/lessons" className="hover:text-[#f4de9c]">Lessons</Link>
            <Link href="/dashboard" className="hover:text-[#f4de9c]">Dashboard</Link>
            <button
              type="button"
              onClick={() => supabase.auth.signOut().then(() => { window.location.href = "/"; })}
              className="rounded-full border border-[#d8b259] px-4 py-2 text-[#f4de9c] hover:bg-[#d8b259]/15"
            >
              Log out
            </button>
          </>
        ) : loading ? null : (
          <>
            <Link href="/login" className="hover:text-[#f4de9c]">Log in</Link>
            <Link href="/signup" className="rounded-full border border-[#d8b259] px-4 py-2 text-[#f4de9c] hover:bg-[#d8b259]/15">
              Join
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
