"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getAccountDirectory, type OrganizationRole } from "@/lib/account-directory";
import { loadBusinessOnboarding } from "@/lib/business-onboarding";

/** A business the signed-in wallet belongs to: active memberships, or its own application awaiting review. */
export type BusinessWorkspace = { id: string; name: string; role: OrganizationRole; status: "active" | "pending" };

export type WorkspaceList =
  | { state: "loading" }
  | { state: "error" }
  | { state: "ready"; businesses: BusinessWorkspace[]; partial: boolean };

/** Owners and admins manage the team and the Developers area. */
export const canManage = (role: OrganizationRole) => role === "owner" || role === "admin";

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;

/** The business id in an /app/business/{id}/… path, or null for the Personal workspace. */
export function businessIdFromPath(pathname: string): string | null {
  const m = /^\/app\/business\/([^/]+)/.exec(pathname);
  return m && UUID.test(m[1]) ? m[1] : null;
}

/**
 * Loads the businesses for `address` from both backend sources. Each source
 * is reported separately; a failed one is never guessed, only flagged.
 */
export function useBusinessWorkspaces(address: string) {
  const [list, setList] = useState<WorkspaceList>({ state: "loading" });
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => { setList({ state: "loading" }); setRevision((n) => n + 1); }, []);
  useEffect(() => {
    const ctl = new AbortController();
    void Promise.allSettled([getAccountDirectory(address, ctl.signal), loadBusinessOnboarding(address, ctl.signal)]).then(([d, o]) => {
      if (ctl.signal.aborted) return;
      if (d.status === "rejected" && o.status === "rejected") return setList({ state: "error" });
      const businesses: BusinessWorkspace[] = [];
      if (d.status === "fulfilled") for (const org of d.value.organizations) businesses.push({ id: org.id, name: org.display_name, role: org.role, status: "active" });
      if (o.status === "fulfilled")
        for (const app of o.value.applications) if (!businesses.some((b) => b.id === app.id)) businesses.push({ id: app.id, name: app.display_name, role: "owner", status: "pending" });
      setList({ state: "ready", businesses, partial: d.status === "rejected" || o.status === "rejected" });
    });
    return () => ctl.abort();
  }, [address, revision]);
  return { list, reload };
}

type Ctx = { address: string; list: WorkspaceList; reload: () => void };
export const WorkspaceContext = createContext<Ctx | null>(null);

export function useWorkspaces(): Ctx {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspaces outside the app shell");
  return ctx;
}

/** The business for `id` once the list has loaded: undefined while loading, null if the wallet isn't a member. */
export function useBusiness(id: string): BusinessWorkspace | null | undefined {
  const { list } = useWorkspaces();
  if (list.state === "loading") return undefined;
  if (list.state === "error") return null;
  return list.businesses.find((b) => b.id === id) ?? null;
}
