"use client";

import Link from "next/link";
import Gate from "@/app/components/Gate";
import { useIsAdmin } from "@/app/lib/useSession";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#d8b259" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Cards({ userId, email }: { userId: string; email: string }) {
  const isAdmin = useIsAdmin(userId);
  return (
    <main className="mx-auto max-w-5xl px-5 py-14">
      <div className="eyebrow">Members&rsquo; area</div>
      <h1 className="font-display gold-text mt-2 text-4xl font-semibold">Welcome</h1>
      <p className="mt-1 text-sm text-[#b9a778]">{email}</p>
      <div className="rule mt-6 !mx-0" aria-hidden="true" />
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Link href="/lessons" className="card block p-8">
          <Icon d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5v-12zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5v-12z" />
          <h2 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">Lessons</h2>
          <p className="mt-2 text-sm leading-6">Learn the basics and the strategies we trade.</p>
        </Link>
        <div className="card p-8">
          <Icon d="M7 7h11l-3-3M17 17H6l3 3" />
          <h2 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">Auto copying</h2>
          <p className="mt-2 text-sm leading-6 text-[#b9a778]">Connect your MT5 account to copy our trades automatically.</p>
          <p className="mt-4 inline-block rounded-full border border-[#d8b259]/50 px-3 py-1 text-xs uppercase tracking-[.2em] text-[#d8b259]">Coming soon</p>
        </div>
        {isAdmin && (
          <Link href="/admin/lessons" className="card block border-[#f4de9c]/50 p-8">
            <Icon d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
            <h2 className="font-display mt-4 text-2xl font-semibold text-[#f4de9c]">Admin: lessons</h2>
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
