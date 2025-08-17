export interface Node {
  id: number;
  x: number;
  y: number;
  label: string;
}

export interface Edge {
  from: Node;
  to: Node;
  weight: number;
}

export interface Graph {
  nodes: Node[];
  edges: Edge[];
}

export interface AlgorithmResult {
  distances: Record<number, number>;
  previous: Record<number, number | null>;
  executionTime: number;
  nodesVisited: number;
  algorithm: string;
  partitions?: number;
  boundaryNodes?: number;
  frontierNodes?: number[];
  pivotNodes?: number[];
  algorithmSteps?: AlgorithmStep[];
}

export interface AlgorithmStep {
  level: number;
  description: string;
  frontierSize: number;
  pivotCount: number;
  nodesProcessed: number;
}

export type GraphMode = 'addNode' | 'addEdge';

export interface GraphState {
  nodes: Node[];
  edges: Edge[];
  selectedNode: Node | null;
  startNode: number | null;
  mode: GraphMode;
  results: Record<string, AlgorithmResult>;
}
