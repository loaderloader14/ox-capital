"use client";

import Link from "next/link";
import Gate from "@/app/components/Gate";
import { useIsAdmin } from "@/app/lib/useSession";

function Cards({ userId, email }: { userId: string; email: string }) {
  const isAdmin = useIsAdmin(userId);
  const card = "rounded-2xl border border-[#d8b259]/30 bg-black/60 p-6";
  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="font-display text-3xl font-semibold text-[#f4de9c]">Welcome</h1>
      <p className="mt-1 text-sm text-[#b9a778]">{email}</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Link href="/lessons" className={card + " block hover:border-[#f4de9c]/70"}>
          <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Lessons</h2>
          <p className="mt-2 text-sm leading-6">Learn the basics and the strategies we trade.</p>
        </Link>
        <div className={card}>
          <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Auto copying</h2>
          <p className="mt-2 text-sm leading-6 text-[#b9a778]">Connect your MT5 account to copy our trades automatically. Coming soon.</p>
        </div>
        {isAdmin && (
          <Link href="/admin/lessons" className={card + " block border-[#f4de9c]/50 hover:border-[#f4de9c]"}>
            <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Admin: lessons</h2>
            <p className="mt-2 text-sm leading-6">Add, publish and remove lessons.</p>
          </Link>
        )}
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return <Gate>{(s) => <Cards userId={s.user.id} email={s.user.email || ""} />}</Gate>;
}
