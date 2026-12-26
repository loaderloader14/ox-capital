import Link from "next/link";

const POINTS = [
  "Three dedicated traders",
  "Live signals on Telegram",
  "Two Google Meet calls every week",
  "In-person lessons around the UK",
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-14 md:px-8">
      <div className="eyebrow">About us</div>
      <h1 className="font-display gold-text mt-2 text-4xl font-semibold md:text-5xl">A community built for traders</h1>
      <div className="rule mt-6 !mx-0" aria-hidden="true" />
      <p className="mt-8 text-lg leading-8">
        Ox Capital Trading Group is a trading community led by three dedicated traders. We share our signals, teach what we trade, and meet our members live every week and in person across the UK.
      </p>
      <p className="mt-4 text-lg leading-8">
        Membership is free, with no hidden costs. Our aim is simple: help you understand the markets, trade with more confidence and grow as part of a community.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {POINTS.map((p) => (
          <li key={p} className="card flex items-center gap-3 px-6 py-4">
            <span className="text-[#d8b259]" aria-hidden="true">&#10003;</span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
      <section className="mt-12" aria-labelledby="partner">
        <div className="eyebrow">Our partner</div>
        <h2 id="partner" className="font-display gold-text mt-2 text-3xl font-semibold md:text-4xl">A close partnership with Moneta Markets</h2>
        <div className="rule mt-5 !mx-0" aria-hidden="true" />
        <p className="mt-6 text-lg leading-8">
          We work closely with Moneta Markets, and that partnership is good for our members. They have a great support agent who helps us solve any issues as soon as possible, so problems do not drag on.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          <li className="card px-6 py-5"><div className="font-display text-xl text-[#f4de9c]">Fast support</div><p className="mt-1 text-sm leading-6">A dedicated support agent who resolves issues quickly.</p></li>
          <li className="card px-6 py-5"><div className="font-display text-xl text-[#f4de9c]">Deposit bonuses</div><p className="mt-1 text-sm leading-6">Bonuses on deposits offered by Moneta Markets.</p></li>
          <li className="card px-6 py-5"><div className="font-display text-xl text-[#f4de9c]">Cash back rewards</div><p className="mt-1 text-sm leading-6">Cash back rewards on your trading.</p></li>
        </ul>
        <p className="mt-4 text-xs text-[#b9a778]">Offers are provided by Moneta Markets, may change, and terms apply. Trading carries a high level of risk and you can lose some or all of your money.</p>
      </section>

      <div className="card mt-12 p-8 text-center">
        <p className="font-display text-2xl text-[#f4de9c]">Join a trusted community and take your trading to the next level.</p>
        <Link href="/signup" className="btn btn-gold mt-6">Join free</Link>
      </div>
    </main>
  );
}
