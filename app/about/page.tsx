import Link from "next/link";

const POINTS = [
  "Three dedicated traders",
  "Live signals on Telegram",
  "Two Zoom calls every week",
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
      <div className="card mt-12 p-8 text-center">
        <p className="font-display text-2xl text-[#f4de9c]">Join a trusted community and take your trading to the next level.</p>
        <Link href="/signup" className="btn btn-gold mt-6">Join free</Link>
      </div>
    </main>
  );
}
