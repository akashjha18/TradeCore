"use client";

import { useSystemStatus } from "@/hooks/use-system-status";
import { cn } from "@/lib/utils";

export function SystemStatusPill() {
  const { data, isPending, isError } = useSystemStatus();

  if (isPending) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 rounded-sm border border-border-subtle bg-surface px-2.5 py-1 font-mono text-[11px] text-muted"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-subtle" />
        <span>API CHECK</span>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 rounded-sm border border-red-500/30 bg-red-500/10 px-2.5 py-1 font-mono text-[11px] text-red-400"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-negative" />
        <span>API OFFLINE</span>
      </div>
    );
  }

  const isHealthy = data.status === "UP";

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2 rounded-sm border px-2.5 py-1 font-mono text-[11px]",
        isHealthy
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          : "border-amber-500/30 bg-amber-500/10 text-amber-400",
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", isHealthy ? "bg-positive" : "bg-warning")} />
      <span className="tabular-nums">API {data.status}</span>
    </div>
  );
}
