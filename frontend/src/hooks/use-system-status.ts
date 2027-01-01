"use client";

import { useQuery } from "@tanstack/react-query";
import { systemApi } from "@/lib/api-client";

export const SYSTEM_STATUS_QUERY_KEY = ["system", "status"] as const;
export const SYSTEM_VERSION_QUERY_KEY = ["system", "version"] as const;

export function useSystemStatus() {
  return useQuery({
    queryKey: SYSTEM_STATUS_QUERY_KEY,
    queryFn: ({ signal }) => systemApi.getStatus(signal),
    refetchInterval: 15000,
    retry: 1,
    staleTime: 5000,
  });
}

export function useSystemVersion() {
  return useQuery({
    queryKey: SYSTEM_VERSION_QUERY_KEY,
    queryFn: ({ signal }) => systemApi.getVersion(signal),
    retry: 1,
    staleTime: 60000,
  });
}
