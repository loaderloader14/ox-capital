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
        <h2 className="font-display text-[clamp(28px,3.4vw,40px)] font-semibold tracking-[.04em] text-[#f4de9c]">Welcome to Ox Capital</h2>
      </div>
      {embed ? (
        <div className="card mt-8 overflow-hidden p-2">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
            <iframe
              src={embed}
              title="Welcome to Ox Capital"
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        </div>
      ) : (
        <div className="relative mt-6 aspect-video w-full select-none" style={{ mixBlendMode: "screen" }} aria-hidden="true">
          <video
            src="/welcome/ox-bull-intro.mp4"
            poster="/welcome/ox-bull-intro.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            tabIndex={-1}
            onContextMenu={(e) => e.preventDefault()}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            style={{
              WebkitMaskImage: "radial-gradient(ellipse closest-side, #000 58%, transparent 100%)",
              maskImage: "radial-gradient(ellipse closest-side, #000 58%, transparent 100%)",
            }}
          />
        </div>
      )}
    </section>
  );
}
