"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

export type PartnerState = "loading" | "approved" | "pending" | "revoked" | "none";

export type Partner = {
  user_id: string;
  business_name: string | null;
  status: string;
  manager_name: string | null;
  manager_telegram: string | null;
  website_status: string;
  website_url: string | null;
  bot_status: string;
  bot_url: string | null;
  signals_url: string | null;
};

// Works out whether the signed-in user may enter the Ox Vault partner area.
// Admins are always allowed in. Everyone else needs an approved row in vault_partners.
export function usePartnerAccess(userId: string | undefined) {
  const [state, setState] = useState<PartnerState>("loading");
  const [partner, setPartner] = useState<Partner | null>(null);

  const check = useCallback(async () => {
    if (!userId) return;
    const [admin, row] = await Promise.all([
      supabase.from("admin_users").select("user_id").eq("user_id", userId).maybeSingle(),
      supabase
        .from("vault_partners")
        .select("user_id,business_name,status,manager_name,manager_telegram,website_status,website_url,bot_status,bot_url,signals_url")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);
    const p = (row.data as Partner | null) || null;
    setPartner(p);
    if (admin.data) return setState("approved");
    if (p?.status === "approved") setState("approved");
    else if (p?.status === "pending") setState("pending");
    else if (p?.status === "revoked") setState("revoked");
    else setState("none");
  }, [userId]);

  useEffect(() => {
    check();
  }, [check]);

  return { state, partner, refresh: check };
}
