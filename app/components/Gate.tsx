"use client";

import Link from "next/link";
import { useSession } from "@/app/lib/useSession";
import type { Session } from "@supabase/supabase-js";

// Shows its children only to signed-in members.
export default function Gate({ children }: { children: (session: Session) => React.ReactNode }) {
  const { session, loading } = useSession();
  if (loading) return <p className="px-6 py-16 text-center text-[#b9a778]">Loading...</p>;
  if (!session) {
    return (
      <main className="mx-auto max-w-md px-5 py-20 text-center">
        <p className="text-lg">This area is for members.</p>
        <div className="mt-6 flex justify-center gap-4">
          <Link href="/login" className="rounded-full border border-[#d8b259] px-6 py-2 text-sm uppercase tracking-[.14em] text-[#f4de9c]">Log in</Link>
          <Link href="/signup" className="rounded-full bg-gradient-to-b from-[#f4de9c] to-[#d8b259] px-6 py-2 text-sm font-semibold uppercase tracking-[.14em] text-black">Join</Link>
        </div>
      </main>
    );
  }
  return <>{children(session)}</>;
}
