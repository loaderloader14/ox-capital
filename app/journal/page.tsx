"use client";

import Link from "next/link";
import VaultGate from "@/app/components/VaultGate";
import Journal from "@/app/components/Journal";

export default function JournalPage() {
  return (
    <VaultGate>
      {(s) => (
        <main className="mx-auto max-w-3xl px-5 py-10 md:px-8">
          <Link href="/members" className="inline-block py-3 text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Members Vault</Link>
          <h1 className="font-display gold-text mt-2 text-4xl font-semibold">My Journal</h1>
          <p className="mt-2 text-sm leading-6 text-[#b9a778]">Your own private trading journal. Write what you learn, what you want to practise and how your trades felt. Open any lesson booklet and the same journal is there beside it.</p>
          <div className="rule mt-4 !mx-0" aria-hidden="true" />
          <div className="mt-6">
            <Journal userId={s.user.id} />
          </div>
        </main>
      )}
    </VaultGate>
  );
}
