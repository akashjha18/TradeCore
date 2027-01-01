"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Menu, X } from "lucide-react";
import { SystemStatusPill } from "@/components/layout/system-status-pill";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/trade", label: "Trade" },
  { href: "/markets", label: "Markets" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/orders", label: "Orders" },
] as const;

export function TopNav() {
  const pathname = usePathname();
  const { mobileNavOpen, toggleMobileNav, setMobileNavOpen } = useUiStore();

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-sm border border-emerald-500/40 bg-emerald-500/10 text-positive">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="font-mono uppercase tracking-wider">TradeCore</span>
            <span className="hidden rounded-sm border border-border-strong px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-muted sm:inline">
              Phase 01
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "rounded-sm px-2.5 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-surface-elevated text-foreground border border-border-strong"
                      : "text-muted hover:bg-surface hover:text-foreground border border-transparent",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[10px] uppercase tracking-widest text-subtle lg:inline">
            Simulated Exchange
          </span>
          <SystemStatusPill />
          <button
            type="button"
            onClick={toggleMobileNav}
            aria-expanded={mobileNavOpen}
            aria-controls="mobile-nav"
            aria-label="Toggle navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border-strong text-muted hover:text-foreground md:hidden"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileNavOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border-subtle bg-surface px-4 py-2 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "rounded-sm px-3 py-2 text-xs font-medium",
                    isActive
                      ? "bg-surface-elevated text-foreground border border-border-strong"
                      : "text-muted hover:bg-surface-elevated hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
