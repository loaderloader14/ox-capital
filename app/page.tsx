import Link from "next/link";
import Globe from "@/app/components/Globe";

const PLANS = [
  { name: "High Risk, High Return", text: "For investors who accept bigger swings in the pursuit of the strongest growth.", level: 3 },
  { name: "Medium Risk, Medium Return", text: "A balance of growth and steadiness, for a measured approach to building your balance.", level: 2 },
  { name: "Safe and Slow, Small Return", text: "Careful, steady growth for those who value protecting their money above all else.", level: 1 },
];

const STEPS = [
  { n: "01", title: "Learn", text: "Work through the members' lessons, from the basics to the strategies we trade ourselves." },
  { n: "02", title: "Connect", text: "Link your own MT5 trading account securely and choose the lot size that suits you." },
  { n: "03", title: "Copy", text: "Our trades are copied to your account automatically. You stay in control and can stop at any time." },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#d8b259" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function Home() {
  return (
    <main>
      <section className="flex flex-col items-center px-5 pb-6 pt-10 text-center md:pt-16">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Ox Capital Trading Group, a golden bull inside a circle" width={1100} height={608} className="h-auto w-[min(640px,92vw)]" />
        <div className="rule mt-6" aria-hidden="true" />
        <h1 className="font-display gold-text mt-8 max-w-[26ch] text-[clamp(28px,4vw,46px)] font-semibold leading-[1.15]">
          Automated investing that grows your balance.
        </h1>
        <p className="mt-6 max-w-[56ch] text-[clamp(16px,1.6vw,19px)] leading-8 text-[#ebdcb4]">
          Choose the level of risk that suits you. Our trading systems work every market day, and you can learn exactly how with our members-only lessons.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/signup" className="btn btn-gold">Create your account</Link>
          <Link href="/#plans" className="btn btn-ghost">View the plans</Link>
        </div>
        <div className="mt-14">
          <Globe size={140} />
        </div>
        <figure className="mt-12 max-w-[34em] px-1">
          <div className="rule mb-6" aria-hidden="true" />
          <blockquote className="font-display text-[clamp(21px,2.3vw,28px)] font-medium italic leading-[1.5] text-[#f4de9c]">
            &ldquo;Great rewards rarely come without great risks. Sometimes you have to gamble on yourself to gain what others are too afraid to chase.&rdquo;
          </blockquote>
          <div className="rule mt-6" aria-hidden="true" />
        </figure>
      </section>

      <section id="plans" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24 md:px-8">
        <div className="text-center">
          <div className="eyebrow">Investment plans</div>
          <h2 className="font-display mt-3 text-[clamp(28px,3.4vw,40px)] font-semibold tracking-[.04em] text-[#f4de9c]">Choose your investment</h2>
        </div>
        <div className="mt-12 grid gap-7 md:grid-cols-3">
          {PLANS.map((p) => (
            <article key={p.name} className="card lift p-8">
              <div className="meter" role="img" aria-label={"Risk level " + p.level + " of 3"}>
                {[1, 2, 3].map((i) => (
                  <i key={i} className={i <= p.level ? "on" : ""} />
                ))}
              </div>
              <h3 className="font-display mt-6 text-[25px] font-bold leading-tight text-[#f4de9c]">{p.name}</h3>
              <p className="mt-3 text-base leading-7">{p.text}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-[#b9a778]">No profit is promised or guaranteed. Capital is at risk.</p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-7 px-5 pt-24 md:grid-cols-2 md:px-8">
        <div className="card p-9">
          <Icon d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5v-12zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5v-12z" />
          <h3 className="font-display mt-5 text-3xl font-semibold text-[#f4de9c]">Members&rsquo; lessons</h3>
          <p className="mt-3 text-base leading-7">A private library that takes you from the basics of the market to the strategies we trade. New lessons are added by our team, and you can come back to them at any time.</p>
          <Link href="/lessons" className="mt-6 inline-block text-sm uppercase tracking-[.16em] text-[#f4de9c] underline-offset-8 hover:underline">Open the lessons</Link>
        </div>
        <div className="card p-9">
          <Icon d="M7 7h11l-3-3M17 17H6l3 3M18 7v0M6 17v0" />
          <h3 className="font-display mt-5 text-3xl font-semibold text-[#f4de9c]">Auto copying</h3>
          <p className="mt-3 text-base leading-7">Connect your own MT5 account and our trades are copied to it automatically, at the size you choose. Nothing for you to switch on once you are connected.</p>
          <p className="mt-6 inline-block rounded-full border border-[#d8b259]/50 px-4 py-1 text-xs uppercase tracking-[.2em] text-[#d8b259]">Coming soon</p>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24 md:px-8">
        <div className="text-center">
          <div className="eyebrow">How it works</div>
          <h2 className="font-display mt-3 text-[clamp(28px,3.4vw,40px)] font-semibold tracking-[.04em] text-[#f4de9c]">Three simple steps</h2>
        </div>
        <div className="mt-12 grid gap-7 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="text-center">
              <div className="font-display gold-text text-6xl font-bold">{s.n}</div>
              <h3 className="font-display mt-2 text-2xl font-semibold text-[#f4de9c]">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-[28ch] text-base leading-7">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 pt-24 md:px-8">
        <div className="card flex flex-col items-center p-10 text-center md:p-14">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/emblem.png" alt="" width={110} height={91} className="h-24 w-auto" />
          <h2 className="font-display gold-text mt-5 text-[clamp(26px,3vw,36px)] font-semibold">Ready to start?</h2>
          <p className="mt-3 max-w-[44ch] text-base leading-7">Create your free account and start with the lessons today.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/signup" className="btn btn-gold">Create your account</Link>
            <Link href="/login" className="btn btn-ghost">Log in</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
