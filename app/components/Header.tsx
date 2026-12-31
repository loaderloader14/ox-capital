"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";
import { useSession, useIsAdmin } from "@/app/lib/useSession";

export default function Header() {
  const { session, loading } = useSession();
  const isAdmin = useIsAdmin(session?.user.id);
  const [open, setOpen] = useState(false);
  const link = "whitespace-nowrap text-[13px] uppercase tracking-[.16em] text-[#ebdcb4] transition hover:text-[#f4de9c]";
  const pill = "whitespace-nowrap rounded-full border border-[#d8b259] px-5 py-2 text-[13px] uppercase tracking-[.14em] text-[#f4de9c] transition hover:bg-[#d8b259]/15";
  const mob = "block border-b border-[#d8b259]/15 px-2 py-4 text-sm uppercase tracking-[.18em] text-[#ebdcb4] hover:text-[#f4de9c]";

  function logout() {
    supabase.auth.signOut().then(() => {
      window.location.href = "/";
    });
  }

  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#d8b259]/20 bg-[#050403]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3 md:px-8">
        <Link href="/" className="flex min-h-[44px] shrink-0 items-center gap-3" aria-label="Ox Capital Trading Group, home" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/emblem.png" alt="" width={48} height={40} className="h-8 w-auto sm:h-10" />
          <span className="font-display whitespace-nowrap text-base font-bold tracking-[.16em] text-[#f4de9c] sm:text-xl sm:tracking-[.26em]">OX CAPITAL</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main">
          <Link href="/#included" className={link + " hidden 2xl:inline"}>What you get</Link>
          <Link href="/vault" className={link}>Ox Vault</Link>
          {session && <Link href="/members" className={link}>Members Vault</Link>}
          <Link href="/about" className={link}>About</Link>
          <Link href="/testimonials" className={link + " hidden xl:inline"}>Testimonials</Link>
          <Link href="/contact" className={link}>Contact</Link>
          {session ? (
            <>
              <Link href="/dashboard" className={link}>Dashboard</Link>
              {isAdmin && <Link href="/admin" className={link}>Admin</Link>}
              <button type="button" onClick={logout} className={pill}>Log out</button>
            </>
          ) : loading ? null : (
            <>
              <Link href="/login" className={link}>Log in</Link>
              <Link href="/signup" className={pill}>Join free</Link>
            </>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d8b259]/60 text-[#f4de9c] lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav className="border-t border-[#d8b259]/20 bg-[#050403]/95 px-5 pb-6 pt-2 lg:hidden" aria-label="Mobile">
          <Link href="/#included" className={mob} onClick={close}>What you get</Link>
          <Link href="/vault" className={mob} onClick={close}>Ox Vault</Link>
          {session && <Link href="/members" className={mob} onClick={close}>Members Vault</Link>}
          <Link href="/about" className={mob} onClick={close}>About</Link>
          <Link href="/testimonials" className={mob} onClick={close}>Testimonials</Link>
          <Link href="/contact" className={mob} onClick={close}>Contact</Link>
          {session ? (
            <>
              <Link href="/dashboard" className={mob} onClick={close}>Dashboard</Link>
              {isAdmin && <Link href="/admin" className={mob} onClick={close}>Admin</Link>}
              <button type="button" onClick={logout} className="btn btn-ghost mt-5 w-full">Log out</button>
            </>
          ) : loading ? null : (
            <div className="mt-5 flex gap-3">
              <Link href="/login" className="btn btn-ghost flex-1" onClick={close}>Log in</Link>
              <Link href="/signup" className="btn btn-gold flex-1" onClick={close}>Join free</Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
