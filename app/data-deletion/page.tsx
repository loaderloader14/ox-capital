export const metadata = { title: "Data deletion | Ox Capital Trading Group" };

export default function DataDeletion() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <div className="eyebrow">Your data</div>
      <h1 className="font-display gold-text mt-2 text-4xl font-semibold">How to delete your data</h1>
      <div className="rule mt-6 !mx-0" aria-hidden="true" />
      <div className="mt-6 space-y-5 text-base leading-8">
        <p>You are in control of the information you give us. Here is how to remove it.</p>

        <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Disconnect an account yourself</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Log in and open the page where you connected the account: <strong>Members Vault</strong> for Account Progression, or <strong>Ox Vault partner area</strong> then <strong>Social growth</strong> for social accounts.</li>
          <li>Select the account and click <strong>Remove</strong> or <strong>Disconnect</strong>.</li>
          <li>This deletes the saved password or access token for that account and the history we stored from it.</li>
        </ol>
        <p>For Instagram, TikTok and YouTube you can also remove our access from inside the platform&rsquo;s own settings, under connected apps or apps and websites.</p>

        <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Delete everything</h2>
        <p>To delete your whole account and everything connected to it, send us a request through the <a href="/contact" className="text-[#f4de9c] underline underline-offset-4">contact page</a> from the email address on your account, with the subject &ldquo;Delete my data&rdquo;. We will confirm by email and delete your information within 30 days.</p>
        <p>See the <a href="/privacy" className="text-[#f4de9c] underline underline-offset-4">privacy policy</a> for what we keep and why.</p>
      </div>
    </main>
  );
}
