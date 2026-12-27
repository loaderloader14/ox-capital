"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";
import type { Partner } from "@/app/lib/usePartnerAccess";

export default function BrokerLink({ partner }: { partner: Partner | null }) {
  const [url, setUrl] = useState<string | null | undefined>(undefined);
  const tg = partner?.manager_telegram || "https://t.me/OX_CAPITAL_SUPPORT";

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "introducing_broker_url")
      .maybeSingle()
      .then(({ data }) => setUrl(((data as { value: string } | null)?.value || "").trim() || null));
  }, []);

  return (
    <section>
      <h2 className="font-display text-3xl font-semibold text-[#f4de9c]">Introducing Broker</h2>
      <p className="mt-1 text-sm text-[#b9a778]">Your link to our partner broker.</p>
      <div className="rule mt-4 !mx-0" aria-hidden="true" />
      <div className="card mt-6 p-6">
        <p className="text-sm leading-6">Use the button below to open the broker sign-up page. Share the same link with your community so they can open their account.</p>
        {url === undefined && <p className="mt-5 text-sm text-[#b9a778]">Loading...</p>}
        {url === null && <p className="mt-5 text-sm text-[#b9a778]">Your link is being prepared. Message your account manager if you need it sooner.</p>}
        {url && (
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-gold !min-h-[44px]">Open broker sign-up</a>
            <button type="button" onClick={() => navigator.clipboard?.writeText(url)} className="btn btn-ghost !min-h-[44px]">Copy link</button>
          </div>
        )}
        <p className="mt-6 text-sm text-[#b9a778]">Need help setting up? <a href={tg} target="_blank" rel="noopener noreferrer" className="text-[#f4de9c] underline">Message your account manager</a>.</p>
      </div>
    </section>
  );
}
