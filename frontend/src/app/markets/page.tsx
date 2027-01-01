import { UpcomingModuleView } from "@/features/system/upcoming-module-view";

export default function MarketsPage() {
  return (
    <UpcomingModuleView
      title="Markets & Instruments"
      phase="Planned · Phase 03 / 06"
      summary="Simulated securities directory with configured tick sizes, lot sizes, trading session states, and historical OHLCV market data."
      plannedCapabilities={[
        "Instrument catalog displaying symbol, quote currency, tick size, and lot size",
        "Market session status controls (PRE_OPEN, OPEN, HALTED, CLOSED)",
        "Historical candlestick snapshots and simulated session summaries",
        "Watchlist management persisted per authenticated user",
      ]}
    />
  );
}
