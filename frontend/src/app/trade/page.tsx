import { UpcomingModuleView } from "@/features/system/upcoming-module-view";

export default function TradePage() {
  return (
    <UpcomingModuleView
      title="Trading Terminal"
      phase="Planned · Phase 05–06"
      summary="Live order book ladder, ticket entry (LIMIT/MARKET), TradingView Lightweight Charts candlesticks, and real-time WebSocket trade tape."
      plannedCapabilities={[
        "L2 bid/ask order book depth synchronized over WebSocket",
        "BUY/SELL LIMIT & MARKET order ticket with Zod & React Hook Form validation",
        "Pre-trade cash/share reservation preview and Idempotency-Key generation",
        "TradingView Lightweight Charts candlestick and volume view",
        "Deterministic execution tape fed directly from the matching engine",
      ]}
    />
  );
}
