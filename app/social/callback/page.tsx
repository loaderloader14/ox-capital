"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";

const REDIRECT = "https://www.ox-capital.co.uk/social/callback";

export default function SocialCallback() {
  const [state, setState] = useState<"working" | "ok" | "error">("working");
  const [text, setText] = useState("Finishing your connection...");

  useEffect(() => {
    (async () => {
      const q = new URLSearchParams(window.location.search);
      const code = q.get("code");
      const st = q.get("state");
      if (q.get("error") || !code) {
        setState("error");
        setText(q.get("error_description") || "The connection was cancelled. You can try again from the Social growth page.");
        return;
      }
      let saved: string | null = null;
      try { saved = localStorage.getItem("ox_social_state"); localStorage.removeItem("ox_social_state"); } catch {}
      if (!saved || saved !== st) {
        setState("error");
        setText("This connection could not be checked (saved " + (saved ? "yes" : "no") + ", returned " + (st ? "yes" : "no") + ", address " + window.location.hostname + "). Please start again from www.ox-capital.co.uk, on the Social growth page.");
        return;
      }
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user.id;
      if (!uid) {
        setState("error");
        setText("Please log in first, then start the connection again from the Social growth page.");
        return;
      }
      const { error } = await supabase.from("social_oauth_codes").insert({ user_id: uid, platform: saved.startsWith("tiktok:") ? "tiktok" : "instagram", code, redirect_uri: REDIRECT });
      if (error) {
        setState("error");
        setText("We could not save the connection (" + error.message + ").");
        return;
      }
      window.history.replaceState(null, "", "/social/callback");
      setState("ok");
      setText("Connected. We are reading your account now. Your numbers appear on the Social growth page within a few minutes.");
    })();
  }, []);

  return (
    <main className="mx-auto max-w-xl px-5 py-20 text-center">
      <div className="eyebrow">Social account</div>
      <h1 className="font-display gold-text mt-2 text-4xl font-semibold">{state === "error" ? "Not connected" : state === "ok" ? "Connected" : "One moment"}</h1>
      <p className={"mt-6 text-base leading-7 " + (state === "error" ? "text-red-300" : "")}>{text}</p>
      {state !== "working" && <Link href="/partner" className="btn btn-gold mt-8 inline-block">Back to the Ox Vault partner area</Link>}
    </main>
  );
}
