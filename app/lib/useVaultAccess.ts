"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";

export type VaultState = "loading" | "approved" | "pending" | "revoked" | "none";

// Works out whether the signed-in user may enter the Members Vault.
// Admins are always allowed in. Everyone else needs an approved row in vault_members.
export function useVaultAccess(userId: string | undefined) {
  const [state, setState] = useState<VaultState>("loading");

  const check = useCallback(async () => {
    if (!userId) return;
    const [admin, row] = await Promise.all([
      supabase.from("admin_users").select("user_id").eq("user_id", userId).maybeSingle(),
      supabase.from("vault_members").select("status").eq("user_id", userId).maybeSingle(),
    ]);
    if (admin.data) return setState("approved");
    const status = row.data?.status as string | undefined;
    if (status === "approved") setState("approved");
    else if (status === "pending") setState("pending");
    else if (status === "revoked") setState("revoked");
    else setState("none");
  }, [userId]);

  useEffect(() => {
    check();
  }, [check]);

  return { state, refresh: check };
}
