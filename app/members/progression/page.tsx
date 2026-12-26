"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProgressionRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/members");
  }, [router]);
  return <main className="mx-auto max-w-6xl px-5 py-12 text-[#b9a778]">Loading...</main>;
}
