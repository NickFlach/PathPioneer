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

export const algorithmResultSchema = z.object({
  distances: z.record(z.number()),
  previous: z.record(z.number().nullable()),
  executionTime: z.number(),
  nodesVisited: z.number(),
  algorithm: z.string(),
  partitions: z.number().optional(),
  boundaryNodes: z.number().optional(),
});

export type Node = z.infer<typeof nodeSchema>;
export type Edge = z.infer<typeof edgeSchema>;
export type Graph = z.infer<typeof graphSchema>;
export type AlgorithmResult = z.infer<typeof algorithmResultSchema>;
