"use client";

import Link from "next/link";
import { useSession } from "@/app/lib/useSession";
import type { Session } from "@supabase/supabase-js";

// Shows its children only to signed-in members.
export default function Gate({ children }: { children: (session: Session) => React.ReactNode }) {
  const { session, loading } = useSession();
  if (loading) return <p className="px-6 py-24 text-center text-[#b9a778]">Loading...</p>;
  if (!session) {
    return (
      <main className="mx-auto max-w-md px-5 py-20">
        <div className="card p-10 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/emblem.png" alt="" width={110} height={91} className="mx-auto h-20 w-auto" />
          <h1 className="font-display gold-text mt-4 text-3xl font-semibold">Members only</h1>
          <p className="mt-2 text-sm text-[#b9a778]">Log in or create a free account to see this page.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login" className="btn btn-ghost">Log in</Link>
            <Link href="/signup" className="btn btn-gold">Join</Link>
          </div>
        </div>
      </main>
    );
  }
  return <>{children(session)}</>;
}
