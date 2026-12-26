"use client";

import Link from "next/link";
import { supabase } from "@/app/lib/supabase";
import { useSession } from "@/app/lib/useSession";

export default function Header() {
  const { session, loading } = useSession();
  const link = "whitespace-nowrap text-[12px] uppercase tracking-[.14em] text-[#ebdcb4] transition hover:text-[#f4de9c] md:text-[13px] md:tracking-[.16em]";
  const pill = "whitespace-nowrap rounded-full border border-[#d8b259] px-4 py-2 text-[12px] uppercase tracking-[.14em] text-[#f4de9c] transition hover:bg-[#d8b259]/15 md:px-5 md:text-[13px]";

  return (
    <header className="sticky top-0 z-30 border-b border-[#d8b259]/20 bg-[#050403]/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Ox Capital Trading Group, home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/emblem.png" alt="" width={48} height={40} className="h-8 w-auto sm:h-10" />
          <span className="font-display whitespace-nowrap text-base font-bold tracking-[.16em] text-[#f4de9c] sm:text-xl sm:tracking-[.26em]">OX CAPITAL</span>
        </Link>
        <nav className="flex items-center gap-4 lg:gap-6" aria-label="Main">
          <Link href="/#included" className={link + " hidden lg:inline"}>What you get</Link>
          <Link href="/#traders" className={link + " hidden lg:inline"}>Traders</Link>
          <Link href="/vault" className={link + " hidden md:inline"}>Ox Vault</Link>
          <Link href="/markets" className={link + " hidden lg:inline"}>Markets</Link>
          <Link href="/about" className={link + " hidden lg:inline"}>About</Link>
          <Link href="/contact" className={link + " hidden lg:inline"}>Contact</Link>
          {session ? (
            <>
              <Link href="/lessons" className={link}>Lessons</Link>
              <Link href="/dashboard" className={link}>Dashboard</Link>
              <button type="button" onClick={() => supabase.auth.signOut().then(() => { window.location.href = "/"; })} className={pill}>
                Log out
              </button>
            </>
          ) : loading ? null : (
            <>
              <Link href="/login" className={link}>Log in</Link>
              <Link href="/signup" className={pill}>Join free</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
