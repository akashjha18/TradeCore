"use client";

import { RefreshCw, Server, Database, Cpu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSystemStatus, useSystemVersion } from "@/hooks/use-system-status";
import { getApiBaseUrl } from "@/lib/api-client";

export function SystemStatusCard() {
  const statusQuery = useSystemStatus();
  const versionQuery = useSystemVersion();

  const status = statusQuery.data;
  const version = versionQuery.data;

  const isLoading = statusQuery.isPending;
  const isError = statusQuery.isError;
  const isHealthy = status?.status === "UP";

  return (
    <section
      aria-labelledby="system-status-heading"
      className="rounded-sm border border-border-subtle bg-surface"
    >
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Server className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
          <h2 id="system-status-heading" className="font-mono text-[11px] font-medium uppercase tracking-wider text-foreground">
            Live Backend Connectivity
          </h2>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void statusQuery.refetch();
            void versionQuery.refetch();
          }}
          disabled={statusQuery.isFetching}
        >
          <RefreshCw
            className={`h-3 w-3 ${statusQuery.isFetching ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Refresh</span>
        </Button>
      </div>

      <div className="divide-y divide-border-subtle">
        <div className="flex flex-col gap-1 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <span className="shrink-0 text-muted">Endpoint</span>
          <span className="break-all font-mono text-[11px] text-foreground sm:text-right">
            {getApiBaseUrl()}/api/v1/system/status
          </span>
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 text-xs">
          <span className="text-muted">API Service</span>
          {isLoading ? (
            <Badge variant="neutral">Checking</Badge>
          ) : isError || !status ? (
            <Badge variant="negative">Unavailable</Badge>
          ) : (
            <Badge variant={isHealthy ? "positive" : "warning"}>{status.status}</Badge>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 text-xs">
          <span className="flex items-center gap-1.5 text-muted">
            <Database className="h-3 w-3" aria-hidden="true" />
            PostgreSQL
          </span>
          {isLoading ? (
            <span className="font-mono text-[11px] text-subtle">—</span>
          ) : isError || !status ? (
            <span className="font-mono text-[11px] text-negative">UNREACHABLE</span>
          ) : (
            <span
              className={`font-mono text-[11px] ${
                status.databaseStatus === "UP" ? "text-positive" : "text-warning"
              }`}
            >
              {status.databaseStatus}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 text-xs">
          <span className="flex items-center gap-1.5 text-muted">
            <Cpu className="h-3 w-3" aria-hidden="true" />
            Matching Engine
          </span>
          <span className="font-mono text-[11px] text-foreground">
            {status ? status.matchingEngineStatus : "—"}
          </span>
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 text-xs">
          <span className="text-muted">Environment</span>
          <span className="font-mono text-[11px] uppercase text-foreground">
            {status ? status.environment : "—"}
          </span>
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 text-xs">
          <span className="text-muted">Version</span>
          <span className="font-mono text-[11px] tabular-nums text-foreground">
            {version ? version.version : "—"}
          </span>
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 text-xs">
          <span className="text-muted">Last Checked (UTC)</span>
          <span className="font-mono text-[11px] tabular-nums text-muted">
            {status ? status.timestamp : "—"}
          </span>
        </div>
      </div>

      {isError ? (
        <div className="border-t border-red-500/20 bg-red-500/5 px-4 py-2.5 text-[11px] text-red-300">
          {statusQuery.error instanceof Error
            ? statusQuery.error.message
            : "Unable to connect to the backend API."}{" "}
          Start <code className="font-mono text-red-200">exchange-api</code> at{" "}
          <code className="font-mono text-red-200">{getApiBaseUrl()}</code> and retry.
        </div>
      ) : null}
    </section>
  );
}
