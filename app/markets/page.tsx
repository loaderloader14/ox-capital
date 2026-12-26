const KEY = [
  { pair: "XAU/USD", name: "Gold" },
  { pair: "BTC/USD", name: "Bitcoin" },
  { pair: "EUR/JPY", name: "Euro / Yen" },
];
const MORE = ["GBP/USD", "AUD/USD", "USD/JPY", "USD/CHF", "EUR/USD", "GBP/JPY"];

export default function MarketsPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-14 md:px-8">
      <div className="text-center">
        <div className="eyebrow">What we trade</div>
        <h1 className="font-display gold-text mt-2 text-4xl font-semibold md:text-5xl">Markets we trade</h1>
        <div className="rule mt-6" aria-hidden="true" />
        <p className="mx-auto mt-6 max-w-[52ch] text-lg leading-8">We mainly trade three markets, and we also trade other major and minor pairs.</p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {KEY.map((k) => (
          <div key={k.pair} className="card lift p-8 text-center">
            <div className="font-display gold-text text-4xl font-bold">{k.pair}</div>
            <div className="mt-2 text-sm uppercase tracking-[.2em] text-[#b9a778]">{k.name}</div>
          </div>
        ))}
      </div>
      <div className="mt-12 text-center">
        <div className="eyebrow">Plus more pairs</div>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {MORE.map((m) => (
            <span key={m} className="rounded-full border border-[#d8b259]/40 px-5 py-2 text-sm tracking-[.12em] text-[#f4de9c]">{m}</span>
          ))}
        </div>
      </div>
      <p className="mt-12 text-center text-xs text-[#b9a778]">Trading carries a high level of risk and you can lose some or all of your money.</p>
    </main>
  );
}
