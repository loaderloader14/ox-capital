export default function RiskWarning() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <div className="eyebrow">Important</div>
      <h1 className="font-display gold-text mt-2 text-4xl font-semibold">Risk warning</h1>
      <div className="rule mt-6 !mx-0" aria-hidden="true" />
      <div className="mt-6 space-y-4 text-base leading-8">
        <p>Trading foreign exchange, gold and other leveraged products carries a high level of risk and may not be suitable for everyone. You can lose some or all of the money you put in.</p>
        <p>Past performance is not a reliable guide to future results. Nothing on this website is a promise or a guarantee of profit.</p>
        <p>Lessons on this website are for education only. They are not personal financial advice. Only trade with money you can afford to lose, and seek independent advice if you are unsure.</p>
        <p>Copy trading follows the trades of another account. Your results will differ from ours because of timing, fees, spreads and the size you choose.</p>
      </div>
    </main>
  );
}
