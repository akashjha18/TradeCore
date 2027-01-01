import { UpcomingModuleView } from "@/features/system/upcoming-module-view";

export default function PortfolioPage() {
  return (
    <UpcomingModuleView
      title="Portfolio & Virtual Wallet"
      phase="Planned · Phase 03 / 05"
      summary="Double-entry virtual cash ledger, available vs. reserved balances, open security positions, and realized/unrealized PnL analytics."
      plannedCapabilities={[
        "Available and reserved virtual cash balances backed by PostgreSQL ledger entries",
        "Immutable double-entry ledger transaction history viewer",
        "Holdings breakdown with average entry price and reserved share counts",
        "Reconciled portfolio performance analytics (strictly virtual currency)",
      ]}
    />
  );
}
