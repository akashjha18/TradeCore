import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface UpcomingModuleViewProps {
  title: string;
  phase: string;
  summary: string;
  plannedCapabilities: string[];
}

export function UpcomingModuleView({
  title,
  phase,
  summary,
  plannedCapabilities,
}: UpcomingModuleViewProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between border-b border-border-subtle pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
            <Badge variant="warning">{phase}</Badge>
          </div>
          <p className="text-xs text-muted">{summary}</p>
        </div>
        <Lock className="h-4 w-4 text-subtle" aria-hidden="true" />
      </div>

      <div className="rounded-sm border border-border-subtle bg-surface">
        <div className="border-b border-border-subtle px-4 py-2.5">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted">
            Planned Scope — Not Implemented in Phase 01
          </h2>
        </div>
        <ul className="divide-y divide-border-subtle">
          {plannedCapabilities.map((item) => (
            <li key={item} className="flex items-center gap-3 px-4 py-2.5 text-xs text-foreground">
              <span className="h-1 w-1 rounded-full bg-subtle" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-subtle">
        Per TradeCore&apos;s phased engineering plan, no simulated prices, placeholder balances, or mock
        orders are rendered before the authoritative backend module is implemented.
      </p>

      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-sm border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-elevated"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Overview</span>
        </Link>
      </div>
    </div>
  );
}
