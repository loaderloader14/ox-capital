export const metadata = { title: "Privacy policy | Ox Capital Trading Group" };

export default function Privacy() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <div className="eyebrow">Legal</div>
      <h1 className="font-display gold-text mt-2 text-4xl font-semibold">Privacy policy</h1>
      <div className="rule mt-6 !mx-0" aria-hidden="true" />
      <p className="mt-4 text-sm text-[#b9a778]">Last updated: 26 December 2026</p>
      <div className="mt-6 space-y-5 text-base leading-8">
        <p>This policy explains what personal information Ox Capital Trading Group (&ldquo;Ox Capital&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) collects through this website, why we collect it and how you can control it. We are the controller of the information described here.</p>

        <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">What we collect</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li><strong>Account details:</strong> your email address and a password, kept by our login provider (Supabase) in protected form.</li>
          <li><strong>Messages and applications:</strong> what you send us through the contact form and the Ox Vault application form, such as your name, email and message.</li>
          <li><strong>Account Progression (optional):</strong> if you connect an MT5 account, the account number, server and the read-only investor password you provide. The password is locked in your browser before it is saved and is only unlocked by our private tracker service to read your trading history. It cannot place trades or move money. We store the daily profit and loss, balance and equity results we read.</li>
          <li><strong>Social growth (optional, Ox Vault partners):</strong> the social account names you add, and the public numbers and data we read from them, such as follower counts and video statistics (views, likes and comments). If you choose to connect an Instagram or TikTok account, we receive a secure access token from that platform and use it only to read these statistics. We never post, comment, message or change anything on your accounts.</li>
          <li><strong>Technical data:</strong> basic information such as your browser type and IP address, created by our hosting provider when you visit.</li>
        </ul>

        <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Why we use it</h2>
        <p>To run your account and the members areas, to let you use the features you switch on, to reply to your messages and applications, to keep the website secure, and to meet our legal duties. We do not sell your information and we do not use it for advertising.</p>

        <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Who we share it with</h2>
        <p>Only the service providers that help us run the site: Supabase (database and login), Vercel (website hosting) and, if you connect them, the platforms you choose, such as Meta (Instagram), TikTok and Google (YouTube). Social platform data is shown only to you and to our administrators who support your account. We do not share it with anyone else.</p>

        <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">How long we keep it</h2>
        <p>We keep your information while your account is open. You can disconnect a trading or social account at any time, which deletes its saved credentials, access tokens and history. You can also ask us to delete your account and all related information (see below).</p>

        <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Your rights</h2>
        <p>You can ask to see, correct or delete your information, to object to how we use it, or to withdraw a connection at any time. If you are in the UK, you can also complain to the Information Commissioner&rsquo;s Office. To use any of these rights, contact us through the <a href="/contact" className="text-[#f4de9c] underline underline-offset-4">contact page</a>. To remove your data, follow the steps on the <a href="/data-deletion" className="text-[#f4de9c] underline underline-offset-4">data deletion page</a>.</p>

        <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Changes</h2>
        <p>We may update this policy and will change the date above when we do.</p>
      </div>
    </main>
  );
}
