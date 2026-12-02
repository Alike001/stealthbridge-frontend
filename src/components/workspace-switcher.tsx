"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getAccountDirectory, type AccountDirectory } from "@/lib/account-directory";

type Load = { status: "loading" } | { status: "error" } | { status: "ready"; directory: AccountDirectory };

/** The directory supplies membership labels; choosing one never grants permissions. */
export function WorkspaceSwitcher({ address }: { address: string }) {
  const router = useRouter();
  const pathname = usePathname() ?? "/app";
  const params = useSearchParams();
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [revision, retry] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setLoad({ status: "loading" });
    void getAccountDirectory(address, ctl.signal)
      .then((directory) => { if (!ctl.signal.aborted) setLoad({ status: "ready", directory }); })
      .catch(() => { if (!ctl.signal.aborted) setLoad({ status: "error" }); });
    return () => ctl.abort();
  }, [address, revision]);

  const organizations = load.status === "ready" ? load.directory.organizations : [];
  const isBusiness = pathname.startsWith("/app/business");
  const selectedId = pathname.match(/^\/app\/business\/([^/]+)/)?.[1] ?? params.get("workspace");
  const selected = isBusiness
    ? organizations.some((org) => org.id === selectedId) ? selectedId! : "business"
    : "personal";

  return (
    <div className="sb-workspace-switcher">
      <label htmlFor="workspace" className="sb-sr-only">Workspace</label>
      <select id="workspace" className="sb-input" value={selected} aria-label="Workspace"
        onChange={(event) => {
          const id = event.target.value;
          router.push(id === "personal" ? "/app" : id === "business" ? "/app/business" : `/app/business?workspace=${encodeURIComponent(id)}`);
        }}>
        <option value="personal">Personal</option>
        <option value="business">Business applications</option>
        {organizations.map((org) => <option key={org.id} value={org.id}>{org.display_name} · {org.role}</option>)}
      </select>
      {load.status === "loading" ? <span className="sb-subtle" role="status">Loading memberships…</span> : null}
      {load.status === "error" ? (
        <div className="sb-workspace-error" role="alert">
          <span>Memberships unavailable.</span>
          <button type="button" className="sb-link" onClick={() => retry((n) => n + 1)}>Try again</button>
        </div>
      ) : null}
      {load.status === "ready" && load.directory.has_more ? <span className="sb-subtle">Showing your first 25 memberships.</span> : null}
    </div>
  );
}
