import { z } from "zod";

// Graph data structures
export const nodeSchema = z.object({
  id: z.number(),
  x: z.number(),
  y: z.number(),
  label: z.string(),
});

export const edgeSchema = z.object({
  from: nodeSchema,
  to: nodeSchema,
  weight: z.number().min(1),
});

export const graphSchema = z.object({
  nodes: z.array(nodeSchema),
  edges: z.array(edgeSchema),
});

export const algorithmStepSchema = z.object({
  level: z.number(),
  description: z.string(),
  frontierSize: z.number(),
  pivotCount: z.number(),
  nodesProcessed: z.number(),
});

export const algorithmResultSchema = z.object({
  distances: z.record(z.number()),
  previous: z.record(z.number().nullable()),
  executionTime: z.number(),
  nodesVisited: z.number(),
  algorithm: z.string(),
  partitions: z.number().optional(),
  boundaryNodes: z.number().optional(),
  frontierNodes: z.array(z.number()).optional(),
  pivotNodes: z.array(z.number()).optional(),
  algorithmSteps: z.array(algorithmStepSchema).optional(),
});

export type Node = z.infer<typeof nodeSchema>;
export type Edge = z.infer<typeof edgeSchema>;
export type Graph = z.infer<typeof graphSchema>;
export type AlgorithmStep = z.infer<typeof algorithmStepSchema>;
export type AlgorithmResult = z.infer<typeof algorithmResultSchema>;
