import { z } from "zod";

export const SystemStatusSchema = z.object({
  service: z.string(),
  status: z.enum(["UP", "DEGRADED"]),
  environment: z.string(),
  databaseStatus: z.string(),
  matchingEngineStatus: z.string(),
  timestamp: z.string(),
});

export type SystemStatus = z.infer<typeof SystemStatusSchema>;

export const SystemVersionSchema = z.object({
  name: z.string(),
  tagline: z.string(),
  version: z.string(),
  matchingEngineModule: z.string(),
  matchingEngineVersion: z.string(),
  executionModel: z.string(),
  precisionPolicy: z.string(),
});

export type SystemVersion = z.infer<typeof SystemVersionSchema>;
