import Link from "next/link";
import Globe from "@/app/components/Globe";
import WelcomeVideo from "@/app/components/WelcomeVideo";

const INCLUDED = [
  { title: "Trading signals", text: "Trade ideas sent straight to a private Telegram channel for members.", d: "M3 11l18-8-8 18-2-8-8-2z" },
  { title: "Live Zoom calls", text: "Two calls every week, Wednesday and Friday at 8:30pm UK time.", d: "M3 7h12a2 2 0 012 2v6a2 2 0 01-2 2H3zM17 10l4-2v8l-4-2" },
  { title: "In-person lessons", text: "Learn face to face with the traders at lessons held around the UK.", d: "M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 11a4 4 0 100-8 4 4 0 000 8zM21 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8" },
  { title: "Lessons library", text: "A members-only library that takes you from the basics to the strategies we trade.", d: "M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5v-12zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5v-12z" },
];

const TRADERS = ["Trader one", "Trader two", "Trader three"];

const PLANS = [
  { name: "High Risk, High Return", text: "For investors who accept bigger swings in the pursuit of the strongest growth.", level: 3 },
  { name: "Medium Risk, Medium Return", text: "A balance of growth and steadiness, for a measured approach to building your balance.", level: 2 },
  { name: "Safe and Slow, Small Return", text: "Careful, steady growth for those who value protecting their money above all else.", level: 1 },
];

const STEPS = [
  { n: "01", title: "Join free", text: "Create your free account in a minute. There are no hidden costs." },
  { n: "02", title: "Learn and follow", text: "Use the lessons, get the signals on Telegram and join the weekly calls." },
  { n: "03", title: "Grow", text: "Meet the traders in person, and soon copy their trades to your own account automatically." },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#d8b259" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Heading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="text-center">
      <div className="eyebrow">{eyebrow}</div>
      <h2 className="font-display mt-3 text-[clamp(28px,3.4vw,40px)] font-semibold tracking-[.04em] text-[#f4de9c]">{title}</h2>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <section className="flex flex-col items-center px-5 pb-6 pt-10 text-center md:pt-16">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Ox Capital Trading Group, a golden bull inside a circle" width={900} height={498} className="h-auto w-[min(640px,92vw)]" />
        <div className="rule mt-6" aria-hidden="true" />
        <h1 className="font-display gold-text mt-8 max-w-[24ch] text-[clamp(28px,4vw,46px)] font-semibold leading-[1.15]">
          Learn to trade alongside three dedicated traders.
        </h1>
        <p className="mt-6 max-w-[58ch] text-[clamp(16px,1.6vw,19px)] leading-8 text-[#ebdcb4]">
          Free membership with live signals, two Zoom calls every week, in-person lessons around the UK and a members-only lessons library.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/signup" className="btn btn-gold">Join free</Link>
          <Link href="/vault" className="btn btn-ghost">Discover the Ox Vault</Link>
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

      <WelcomeVideo />

      <section id="included" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24 md:px-8">
        <Heading eyebrow="Free membership" title="Everything you get" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {INCLUDED.map((i) => (
            <div key={i.title} className="card lift p-7">
              <Icon d={i.d} />
              <h3 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">{i.title}</h3>
              <p className="mt-2 text-base leading-7">{i.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-[#b9a778]">Membership is free, with no hidden costs. Auto copying is coming soon.</p>
      </section>

      <section id="traders" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24 md:px-8">
        <Heading eyebrow="Your mentors" title="Meet the traders" />
        <div className="mt-12 grid gap-7 md:grid-cols-3">
          {TRADERS.map((t) => (
            <div key={t} className="card p-8 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/emblem.png" alt="" width={110} height={91} className="mx-auto h-24 w-auto opacity-60" />
              <h3 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">{t}</h3>
              <p className="mt-2 text-sm text-[#b9a778]">Profile coming soon</p>
            </div>
          ))}
        </div>
      </section>

      <section id="plans" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24 md:px-8">
        <Heading eyebrow="Investment plans" title="Choose your investment" />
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

      <section className="mx-auto max-w-6xl px-5 pt-24 md:px-8">
        <div className="card flex flex-col items-center gap-6 p-10 text-center md:flex-row md:p-12 md:text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ox-vault.jpg" alt="Ox Vault, Business Builder Package" width={1000} height={1000} className="h-44 w-auto rounded-xl" />
          <div className="flex-1">
            <div className="eyebrow">For groups and communities</div>
            <h2 className="font-display gold-text mt-2 text-[clamp(26px,3vw,36px)] font-semibold">The Ox Vault Package</h2>
            <p className="mt-3 max-w-[56ch] text-base leading-7">Grow your own community and business with your own website, your own bot, a dedicated account manager and our signals.</p>
          </div>
          <Link href="/vault" className="btn btn-ghost">Learn more</Link>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24 md:px-8">
        <Heading eyebrow="How it works" title="Three simple steps" />
        <div className="mt-12 grid gap-7 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="text-center">
              <div className="font-display gold-text text-6xl font-bold">{s.n}</div>
              <h3 className="font-display mt-2 text-2xl font-semibold text-[#f4de9c]">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-[30ch] text-base leading-7">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 pt-24 md:px-8">
        <div className="card flex flex-col items-center p-10 text-center md:p-14">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/emblem.png" alt="" width={110} height={91} className="h-24 w-auto" />
          <h2 className="font-display gold-text mt-5 text-[clamp(26px,3vw,36px)] font-semibold">Ready to start?</h2>
          <p className="mt-3 max-w-[44ch] text-base leading-7">Join free and start with the lessons today.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/signup" className="btn btn-gold">Join free</Link>
            <Link href="/login" className="btn btn-ghost">Log in</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
