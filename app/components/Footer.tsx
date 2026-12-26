import Link from "next/link";

export default function Footer() {
  const link = "text-sm text-[#ebdcb4] transition hover:text-[#f4de9c]";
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
        </div>
        <div>
          <div className="eyebrow">Explore</div>
          <ul className="mt-4 space-y-2">
            <li><Link href="/#included" className={link}>What you get</Link></li>
            <li><Link href="/vault" className={link}>Ox Vault</Link></li>
            <li><Link href="/about" className={link}>About</Link></li>
            <li><Link href="/contact" className={link}>Contact</Link></li>
          </ul>
        </div>
        <div>
          <div className="eyebrow">Members</div>
          <ul className="mt-4 space-y-2">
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
