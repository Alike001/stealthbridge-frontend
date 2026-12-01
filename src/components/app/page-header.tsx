import type { ReactNode } from "react";

/** Standard header for every signed-in screen: H1, one supporting line, optional actions. */
export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="sb-page-header">
      <div>
        <h1 className="sb-h1">{title}</h1>
        {description ? <p className="sb-body">{description}</p> : null}
      </div>
      {actions ? <div className="sb-actions">{actions}</div> : null}
    </header>
  );
}
