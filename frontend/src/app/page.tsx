import Link from "next/link";
import { ArrowRight, BookOpen, ShieldCheck, Layers, Cpu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SystemStatusCard } from "@/features/system/system-status-card";

const PILLARS = [
  {
    icon: Cpu,
    title: "Pure Java Matching Core",
    detail:
      "Framework-independent Maven module targeting deterministic FIFO price-time priority with single-writer lanes per instrument.",
    status: "Boundary Ready",
  },
  {
    icon: ShieldCheck,
    title: "Financial Integrity First",
    detail:
      "Zero floating-point arithmetic. BigDecimal at API/DB boundaries, integer price ticks and lots inside the matching core, double-entry virtual ledger.",
    status: "Specified",
  },
  {
    icon: Layers,
    title: "Modular Monolith Architecture",
    detail:
      "Cohesive domain modules backed by PostgreSQL & Flyway today, designed for clean extraction alongside Redis and Kafka in future phases.",
    status: "Phase 01",
  },
] as const;

const MODULES = [
  { route: "/trade", label: "Trading Terminal", phase: "Phase 05–06", state: "Planned" },
  { route: "/markets", label: "Markets & Instruments", phase: "Phase 03 / 06", state: "Planned" },
  { route: "/portfolio", label: "Portfolio & Virtual Wallet", phase: "Phase 03 / 05", state: "Planned" },
  { route: "/orders", label: "Orders & Executions", phase: "Phase 05", state: "Planned" },
] as const;

export default function HomePage() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="positive">Phase 01 Foundation</Badge>
            <Badge variant="neutral">Virtual Securities Only</Badge>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Where Precision Meets Performance.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted">
              TradeCore is a production-inspired simulated electronic stock exchange powered by a
              custom Java 21 matching engine boundary, Spring Boot modular monolith, PostgreSQL
              double-entry ledger architecture, and a strict TypeScript trading terminal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/trade"
              className="inline-flex h-8 items-center gap-2 rounded-sm bg-positive px-3.5 text-xs font-semibold text-[#04110b] transition-colors hover:bg-emerald-400"
            >
              <span>Inspect Terminal Routes</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/markets"
              className="inline-flex h-8 items-center gap-2 rounded-sm border border-border-strong bg-surface px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-elevated"
            >
              <BookOpen className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              <span>Markets Scope</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex flex-col justify-between gap-3 rounded-sm border border-border-subtle bg-surface p-3.5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Icon className="h-4 w-4 text-positive" aria-hidden="true" />
                      <span className="font-mono text-[9px] uppercase tracking-wider text-subtle">
                        {pillar.status}
                      </span>
                    </div>
                    <h2 className="text-xs font-semibold text-foreground">{pillar.title}</h2>
                    <p className="text-[11px] leading-relaxed text-muted">{pillar.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <SystemStatusCard />

          <section
            aria-labelledby="route-matrix-heading"
            className="rounded-sm border border-border-subtle bg-surface"
          >
            <div className="border-b border-border-subtle px-4 py-2.5">
              <h2
                id="route-matrix-heading"
                className="font-mono text-[11px] font-medium uppercase tracking-wider text-foreground"
              >
                Terminal Route Matrix
              </h2>
            </div>
            <div className="divide-y divide-border-subtle">
              {MODULES.map((mod) => (
                <Link
                  key={mod.route}
                  href={mod.route}
                  className="flex items-center justify-between px-4 py-2.5 text-xs transition-colors hover:bg-surface-elevated"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-positive">{mod.route}</span>
                    <span className="text-foreground">{mod.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-subtle">{mod.phase}</span>
                    <ArrowRight className="h-3 w-3 text-subtle" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
