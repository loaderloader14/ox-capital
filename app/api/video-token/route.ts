import { createHash } from "crypto";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

// Gives a logged-in, approved member a short-lived private link to one recorded call.
// The Bunny token key never leaves the server.
export async function POST(req: Request) {
  const key = process.env.BUNNY_TOKEN_KEY;
  const library = process.env.BUNNY_LIBRARY_ID || "858544";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key || !url || !anon) return Response.json({ error: "Video is not set up yet." }, { status: 503 });

  const auth = req.headers.get("authorization") || "";
  const jwt = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!jwt) return Response.json({ error: "Please log in." }, { status: 401 });

  let videoId = "";
  try {
    const body = await req.json();
    videoId = String(body?.videoId || "").trim().toLowerCase();
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(videoId)) {
    return Response.json({ error: "Bad video." }, { status: 400 });
  }

  // Everything below runs as the member, so the database rules decide what they may see.
  const sb = createClient(url, anon, { global: { headers: { Authorization: "Bearer " + jwt } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data: u } = await sb.auth.getUser(jwt);
  if (!u?.user) return Response.json({ error: "Please log in." }, { status: 401 });

  const { data: ok } = await sb.rpc("is_vault_member");
  if (ok !== true) return Response.json({ error: "Members only." }, { status: 403 });

  const { data: item } = await sb.from("vault_items").select("id").eq("url", "bunny:" + videoId).eq("published", true).limit(1).maybeSingle();
  if (!item) return Response.json({ error: "Video not found." }, { status: 404 });

  const expires = Math.floor(Date.now() / 1000) + 2 * 60 * 60;
  const token = createHash("sha256").update(key + videoId + expires).digest("hex");
  const src = "https://iframe.mediadelivery.net/embed/" + library + "/" + videoId + "?token=" + token + "&expires=" + expires + "&autoplay=false&preload=true";
  return Response.json({ src }, { headers: { "Cache-Control": "no-store" } });
}
