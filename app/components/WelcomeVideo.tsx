"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

// Turns a YouTube or Vimeo link into an embeddable address.
function embedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
  if (yt) return "https://www.youtube.com/embed/" + yt[1];
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return "https://player.vimeo.com/video/" + vm[1];
  return null;
}

export default function WelcomeVideo() {
  const [url, setUrl] = useState("");

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "welcome_video_url")
      .maybeSingle()
      .then(({ data }) => setUrl((data?.value || "").trim()));
  }, []);

  const embed = url ? embedUrl(url) : null;

  return (
    <section className="mx-auto max-w-4xl px-5 pt-20 md:px-8" aria-label="Welcome video">
      <div className="text-center">
        <div className="eyebrow">A message from the traders</div>
        <h2 className="font-display mt-3 text-[clamp(28px,3.4vw,40px)] font-semibold tracking-[.04em] text-[#f4de9c]">Welcome to Ox Capital</h2>
      </div>
      <div className="card mt-8 overflow-hidden p-2">
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
          {embed ? (
            <iframe
              src={embed}
              title="Welcome to Ox Capital"
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full border border-[#d8b259] bg-[#d8b259]/10">
                <svg viewBox="0 0 24 24" width="34" height="34" fill="#d8b259" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              </span>
              <p className="font-display text-2xl text-[#f4de9c]">Welcome video coming soon</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
