import type { ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, h = 16, w = "100%" }: { className?: string; h?: number; w?: number | string }) {
  return <span className={cn("sb-skeleton", className)} style={{ height: h, width: w }} aria-hidden />;
}

/** A loading placeholder with an accessible name, shaped like the content it replaces. */
export function LoadingPanel({ label, rows = 2 }: { label: string; rows?: number }) {
  return (
    <div className="sb-panel grid gap-3" role="status" aria-label={label}>
      <Skeleton h={14} w="35%" />
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} h={44} />)}
    </div>
  );
}

export function EmptyState({ icon, title, children, action, compact = false }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode; compact?: boolean }) {
  return (
    <div className={cn("sb-empty", compact && "sb-empty-compact")}>
      <span className="sb-empty-icon">{icon}</span>
      <h2 className="sb-h3 !text-[20px]">{title}</h2>
      {children ? <p>{children}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

/** An honest failure: what happened, that nothing was changed, and a retry. */
export function ErrorState({ title, children, onRetry }: { title: string; children?: ReactNode; onRetry?: () => void }) {
  return (
    <div className="sb-alert" data-tone="danger" role="alert">
      <AlertTriangle size={18} aria-hidden />
      <div className="grid flex-1 gap-1">
        <strong>{title}</strong>
        {children ? <span className="text-ink-2">{children}</span> : null}
      </div>
      {onRetry ? (
        <button type="button" className="sb-btn sb-btn-ghost sb-btn-sm" onClick={onRetry}>
          <RefreshCw size={15} aria-hidden /> Try again
        </button>
      ) : null}
    </div>
  );
}
