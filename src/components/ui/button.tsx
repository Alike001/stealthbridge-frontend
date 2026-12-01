import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

/** One button for the whole product: tokens only; asChild styles a Next.js Link without nesting. */
export function Button({
  asChild = false, variant = "primary", size = "md", block = false, loading = false, className, type, children, disabled, ...props
}: React.ComponentProps<"button"> & { asChild?: boolean; variant?: Variant; size?: Size; block?: boolean; loading?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      type={asChild ? undefined : (type ?? "button")}
      disabled={asChild ? undefined : disabled || loading}
      aria-busy={loading || undefined}
      className={cn("sb-btn", `sb-btn-${variant}`, size === "sm" && "sb-btn-sm", size === "lg" && "sb-btn-lg", block && "sb-btn-block", className)}
      {...props}
    >
      {asChild ? children : (<>{loading ? <Loader2 size={16} className="sb-spin" aria-hidden /> : null}{children}</>)}
    </Comp>
  );
}
