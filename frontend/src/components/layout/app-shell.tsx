import type { ReactNode } from "react";
import { TopNav } from "@/components/layout/top-nav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <TopNav />
      <main id="main-content" className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
      <footer className="border-t border-border-subtle bg-surface/50">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 px-4 py-3 text-[11px] text-subtle sm:flex-row sm:items-center sm:px-6">
          <p className="font-mono">
            TradeCore — Where Precision Meets Performance.
          </p>
          <p>
            Simulated electronic exchange environment. Virtual funds and securities only — no real-money execution.
          </p>
        </div>
      </footer>
    </div>
  );
}
