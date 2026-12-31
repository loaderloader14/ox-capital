"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";
import { fixUrl } from "@/app/lib/fixUrl";

const SOCIAL_KEYS = ["social_instagram_url", "social_tiktok_url", "social_telegram_url"];

function Icon({ name }: { name: "instagram" | "tiktok" | "telegram" }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (name === "instagram")
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  if (name === "tiktok")
    return (
      <svg {...common}>
        <path d="M14 3v11.3a3.6 3.6 0 1 1-3.6-3.6" />
        <path d="M14 3c.35 2.7 2 4.3 5 4.5" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M21.2 4.2 2.9 11.3c-.8.3-.8 1.4 0 1.7l4.6 1.5 1.8 5.3c.2.7 1.1.9 1.6.4l2.5-2.4 4.6 3.4c.6.4 1.4.1 1.6-.6L22.7 5.6c.2-.9-.7-1.7-1.5-1.4Z" />
      <path d="m8 14.6 9.3-6.4" />
    </svg>
  );
}

export default function Footer() {
  const [social, setSocial] = useState<Record<string, string>>({});
  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key,value")
      .in("key", SOCIAL_KEYS)
      .then(({ data }) => {
        const m: Record<string, string> = {};
        (data as { key: string; value: string }[] | null)?.forEach((r) => {
          if (fixUrl(r.value)) m[r.key] = fixUrl(r.value);
        });
        setSocial(m);
      });
  }, []);
  const links = [
    { key: "social_instagram_url", label: "Instagram", icon: "instagram" as const },
    { key: "social_tiktok_url", label: "TikTok", icon: "tiktok" as const },
    { key: "social_telegram_url", label: "Telegram", icon: "telegram" as const },
  ].filter((l) => social[l.key]);
  const link = "inline-block py-2 text-sm text-[#ebdcb4] transition hover:text-[#f4de9c]";
  return (
    <footer className="mt-24 border-t border-[#d8b259]/20 bg-[#050403]/70 px-5 py-12 md:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/emblem.png" alt="" width={48} height={40} className="h-10 w-auto" />
            <span className="font-display text-xl font-bold tracking-[.26em] text-[#f4de9c]">OX CAPITAL</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-6 text-[#b9a778]">
            Learn from three dedicated traders. Free membership with signals, live calls and lessons.
          </p>
          {links.length > 0 && (
            <div className="mt-5">
              <div className="eyebrow">Follow us</div>
              <ul className="mt-3 flex gap-3">
                {links.map((l) => (
                  <li key={l.key}>
                    <a href={social[l.key]} target="_blank" rel="noopener noreferrer" aria-label={"Ox Capital on " + l.label} title={l.label} className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d8b259]/40 text-[#f4de9c] transition hover:border-[#f4de9c] hover:bg-[#d8b259]/15">
                      <Icon name={l.icon} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div>
          <div className="eyebrow">Explore</div>
          <ul className="mt-3">
            <li><Link href="/#included" className={link}>What you get</Link></li>
            <li><Link href="/vault" className={link}>Ox Vault</Link></li>
            <li><Link href="/about" className={link}>About</Link></li>
            <li><Link href="/testimonials" className={link}>Client testimonials</Link></li>
            <li><Link href="/contact" className={link}>Contact</Link></li>
          </ul>
        </div>
        <div>
          <div className="eyebrow">Members</div>
          <ul className="mt-3">
            <li><Link href="/signup" className={link}>Create an account</Link></li>
            <li><Link href="/login" className={link}>Log in</Link></li>
            <li><Link href="/partner" className={link}>Ox Vault partner login</Link></li>
            <li><Link href="/risk-warning" className={link}>Risk warning</Link></li>
            <li><Link href="/privacy" className={link}>Privacy policy</Link></li>
            <li><Link href="/terms" className={link}>Terms of use</Link></li>
            <li><Link href="/data-deletion" className={link}>Data deletion</Link></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-[#d8b259]/15 pt-6 text-xs leading-5 text-[#b9a778]">
        <p>
          Capital at risk. Trading carries a high level of risk and you can lose some or all of your money. Past performance is not a guide to future results. Only trade with money you can afford to lose.
        </p>
        <p className="mt-2 tracking-[.1em]">&copy; Ox Capital Trading Group</p>
      </div>
    </footer>
  );
}
