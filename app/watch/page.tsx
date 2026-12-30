"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import VaultGate from "@/app/components/VaultGate";
import { supabase } from "@/app/lib/supabase";

function Player({ videoId, session }: { videoId: string; session: Session }) {
  const [src, setSrc] = useState("");
  const [title, setTitle] = useState("");
  const [about, setAbout] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    supabase
      .from("vault_items")
      .select("title,description")
      .eq("url", "bunny:" + videoId)
      .maybeSingle()
      .then(({ data }) => {
        if (alive && data) {
          setTitle(data.title);
          setAbout(data.description || "");
        }
      });
    fetch("/api/video-token", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
      body: JSON.stringify({ videoId }),
    })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!alive) return;
        if (r.ok && j.src) setSrc(j.src);
        else setErr(j.error || "Sorry, we could not open this video.");
      })
      .catch(() => alive && setErr("Sorry, we could not open this video. Please check your connection and try again."));
    return () => {
      alive = false;
    };
  }, [videoId, session.access_token]);

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/members" className="inline-flex min-h-[44px] items-center text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Back to the Members Vault</Link>
      <h1 className="font-display gold-text mt-2 text-3xl font-semibold md:text-4xl">{title || "Recorded call"}</h1>
      <div className="rule mt-5 !mx-0" aria-hidden="true" />
      {about && <p className="mt-4 text-sm leading-6 text-[#b9a778]">{about}</p>}
      <div className="mt-6 aspect-video w-full overflow-hidden rounded-xl border border-[#d8b259]/30 bg-black">
        {src ? (
          <iframe
            src={src}
            title={title || "Recorded call"}
            className="h-full w-full border-0"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center px-6 text-center text-[#b9a778]">{err || "Loading the video..."}</div>
        )}
      </div>
      <p className="mt-4 text-xs text-[#b9a778]">This video is for Ox Capital members only. Please do not share it.</p>
    </main>
  );
}

function Inner() {
  const params = useSearchParams();
  const v = (params.get("v") || "").toLowerCase();
  const ok = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);
  if (!ok) return <p className="px-6 py-16 text-center">This video could not be found.</p>;
  return <VaultGate>{(s) => <Player videoId={v} session={s} />}</VaultGate>;
}

export default function WatchPage() {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-center text-[#b9a778]">Loading...</p>}>
      <Inner />
    </Suspense>
  );
}
