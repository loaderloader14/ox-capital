import Link from "next/link";

const PLANS = [
  { name: "Lower risk", text: "A steadier approach with smaller position sizes. Aims to protect your balance first." },
  { name: "Balanced risk", text: "A middle path between protection and growth, with moderate position sizes." },
  { name: "Higher risk", text: "Larger position sizes for people who accept bigger swings in return for bigger possible gains." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-5 md:px-8">
      <section className="py-20 text-center md:py-28">
        <p className="text-xs uppercase tracking-[.3em] text-[#b9a778]">Trade &middot; Learn &middot; Grow</p>
        <h1 className="font-display mt-5 text-4xl font-bold leading-tight md:text-6xl">
          <span className="gold-text">Automated trading,</span>
          <br />
          <span className="gold-text">backed by real lessons.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[#ebdcb4]">
          Learn how the markets work, then let our trading system copy its trades to your own account, at the size you choose.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link href="/signup" className="rounded-full bg-gradient-to-b from-[#f4de9c] to-[#d8b259] px-8 py-3 text-sm font-semibold uppercase tracking-[.14em] text-black">
            Create your account
          </Link>
          <Link href="/login" className="rounded-full border border-[#d8b259] px-8 py-3 text-sm font-semibold uppercase tracking-[.14em] text-[#f4de9c] hover:bg-[#d8b259]/15">
            Log in
          </Link>
        </div>
      </section>

      <section id="plans" className="py-10">
        <h2 className="font-display text-center text-3xl font-semibold text-[#f4de9c]">Choose your level of risk</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.name} className="rounded-2xl border border-[#d8b259]/30 bg-black/50 p-6 text-center">
              <h3 className="font-display text-2xl font-semibold text-[#f4de9c]">{p.name}</h3>
              <p className="mt-3 text-sm leading-6 text-[#ebdcb4]">{p.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-center text-xs text-[#b9a778]">No profit is promised or guaranteed. Capital is at risk.</p>
      </section>

      <section className="grid gap-5 py-14 md:grid-cols-2">
        <div className="rounded-2xl border border-[#d8b259]/30 bg-black/50 p-7">
          <h3 className="font-display text-2xl font-semibold text-[#f4de9c]">Lessons</h3>
          <p className="mt-3 text-sm leading-6">A members library that takes you from the basics to the strategies we trade ourselves.</p>
        </div>
        <div className="rounded-2xl border border-[#d8b259]/30 bg-black/50 p-7">
          <h3 className="font-display text-2xl font-semibold text-[#f4de9c]">Auto copying</h3>
          <p className="mt-3 text-sm leading-6">Connect your own MT5 account and our trades copy to it automatically. Coming soon.</p>
        </div>
      </section>
    </main>
  );
}
