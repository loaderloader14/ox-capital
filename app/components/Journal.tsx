"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/app/lib/supabase";

type Entry = { id: string; title: string; body: string; created_at: string; updated_at: string };

const COLS = "id,title,body,created_at,updated_at";

function when(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

// One private journal per member. The same journal is used on the Journal page and inside every lesson booklet.
export default function Journal({ userId, defaultTitle = "", compact = false }: { userId: string; defaultTitle?: string; compact?: boolean }) {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const latest = useRef<Record<string, Entry>>({});

  useEffect(() => {
    let alive = true;
    supabase
      .from("journal_entries")
      .select(COLS)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) {
          setErr("Could not load your journal. Please refresh the page.");
          setEntries([]);
          return;
        }
        const list = (data as Entry[]) || [];
        list.forEach((e) => (latest.current[e.id] = e));
        setEntries(list);
        if (list.length) setOpenId(list[0].id);
      });
    return () => {
      alive = false;
    };
  }, [userId]);

  const save = useCallback(async (id: string) => {
    const e = latest.current[id];
    if (!e) return;
    delete timers.current[id];
    setStatus("saving");
    const { error } = await supabase.from("journal_entries").update({ title: e.title, body: e.body, updated_at: new Date().toISOString() }).eq("id", id);
    setStatus(error ? "error" : "saved");
  }, []);

  // Save anything still waiting when the journal is closed.
  useEffect(() => {
    const t = timers.current;
    return () => {
      Object.keys(t).forEach((id) => {
        clearTimeout(t[id]);
        save(id);
      });
    };
  }, [save]);

  function edit(id: string, patch: Partial<Pick<Entry, "title" | "body">>) {
    const cur = latest.current[id];
    if (!cur) return;
    const next = { ...cur, ...patch };
    latest.current[id] = next;
    setEntries((list) => (list ? list.map((x) => (x.id === id ? next : x)) : list));
    setStatus("saving");
    if (timers.current[id]) clearTimeout(timers.current[id]);
    timers.current[id] = setTimeout(() => save(id), 900);
  }

  async function add() {
    if (busy) return;
    setBusy(true);
    setErr("");
    const { data, error } = await supabase.from("journal_entries").insert({ user_id: userId, title: defaultTitle, body: "" }).select(COLS).single();
    setBusy(false);
    if (error || !data) return setErr("Could not start a new entry. Please try again.");
    const e = data as Entry;
    latest.current[e.id] = e;
    setEntries((list) => [e, ...(list || [])]);
    setOpenId(e.id);
  }

  async function remove(id: string) {
    if (confirmId !== id) {
      setConfirmId(id);
      return;
    }
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
    const { error } = await supabase.from("journal_entries").delete().eq("id", id);
    if (error) return setErr("Could not delete that entry. Please try again.");
    delete latest.current[id];
    setConfirmId(null);
    setEntries((list) => (list ? list.filter((x) => x.id !== id) : list));
    setOpenId((o) => (o === id ? null : o));
  }

  function download() {
    const text = (entries || [])
      .slice()
      .reverse()
      .map((e) => (e.title || "Untitled") + "\n" + when(e.created_at) + "\n\n" + e.body)
      .join("\n\n----------------------------------------\n\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ox-capital-journal.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const label = status === "saving" ? "Saving..." : status === "saved" ? "Saved" : status === "error" ? "Could not save. Check your connection." : "";

  return (
    <div className={compact ? "flex h-full min-h-0 flex-col" : ""}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={add} disabled={busy || entries === null} className="btn btn-gold !min-h-[44px] !px-5 text-sm">
          {busy ? "Adding..." : "+ New entry"}
        </button>
        <span className="text-xs text-[#b9a778]" aria-live="polite">{label}</span>
      </div>
      {err && <p className="mt-3 text-sm text-red-400">{err}</p>}

      <div className={"mt-4 space-y-3 " + (compact ? "min-h-0 flex-1 overflow-y-auto pr-1" : "")}>
        {entries === null && <p className="text-sm text-[#b9a778]">Loading...</p>}
        {entries && entries.length === 0 && !err && (
          <p className="text-sm leading-6 text-[#b9a778]">Your journal is empty. Tap &ldquo;New entry&rdquo; to write your first one: what you learned, what you want to practise, how a trade felt.</p>
        )}
        {entries?.map((e) => {
          const open = openId === e.id;
          return (
            <div key={e.id} className="rounded-xl border border-[#d8b259]/30 bg-black/40">
              <button type="button" onClick={() => setOpenId(open ? null : e.id)} aria-expanded={open} className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-2 text-left">
                <span className="min-w-0">
                  <span className="block truncate text-[#f4de9c]">{e.title || "Untitled entry"}</span>
                  <span className="block text-xs text-[#b9a778]">{when(e.created_at)}</span>
                </span>
                <span className="shrink-0 text-[#b9a778]" aria-hidden="true">{open ? "\u2212" : "+"}</span>
              </button>
              {open && (
                <div className="border-t border-[#d8b259]/20 p-4">
                  <input
                    dir="auto"
                    value={e.title}
                    onChange={(ev) => edit(e.id, { title: ev.target.value })}
                    placeholder="Title (optional)"
                    maxLength={140}
                    className="field !mt-0 text-base"
                    aria-label="Entry title"
                  />
                  <textarea
                    dir="auto"
                    value={e.body}
                    onChange={(ev) => edit(e.id, { body: ev.target.value })}
                    placeholder="Write here. It saves by itself and only you can see it."
                    rows={compact ? 6 : 14}
                    className="field mt-3 w-full resize-y text-base leading-7"
                    aria-label="Journal entry"
                  />
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#b9a778]">Edited {when(e.updated_at)}</span>
                    <button type="button" onClick={() => remove(e.id)} onBlur={() => setConfirmId((c) => (c === e.id ? null : c))} className={"min-h-[44px] rounded-full px-4 text-sm " + (confirmId === e.id ? "border border-red-400 text-red-300" : "text-[#b9a778] hover:text-[#f4de9c]")}>
                      {confirmId === e.id ? "Tap again to delete" : "Delete entry"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className={"text-xs text-[#b9a778] " + (compact ? "hidden sm:block" : "")}>Private to your account. The same journal is in every lesson booklet.</p>
        <button type="button" onClick={download} disabled={!entries?.length} className="min-h-[44px] text-sm text-[#f4de9c] underline-offset-4 hover:underline disabled:opacity-40">Download journal</button>
      </div>
    </div>
  );
}
