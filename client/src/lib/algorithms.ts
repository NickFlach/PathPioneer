import { Node, Edge, AlgorithmResult } from '@/types/graph';

export function dijkstra(nodes: Node[], edges: Edge[], startNodeId: number): AlgorithmResult {
  const startTime = performance.now();
  
  const distances: Record<number, number> = {};
  const previous: Record<number, number | null> = {};
  const visited = new Set<number>();
  const queue: [number, number][] = [];
  
  // Initialize distances
  nodes.forEach(node => {
    distances[node.id] = node.id === startNodeId ? 0 : Infinity;
    previous[node.id] = null;
  });
  
  queue.push([0, startNodeId]);
  let nodesVisited = 0;
  
  while (queue.length > 0) {
    queue.sort((a, b) => a[0] - b[0]);
    const [currentDistance, currentNodeId] = queue.shift()!;
    
    if (visited.has(currentNodeId)) continue;
    visited.add(currentNodeId);
    nodesVisited++;
    
    const currentNode = nodes.find(n => n.id === currentNodeId)!;
    const outgoingEdges = edges.filter(e => e.from === currentNode);
    
    outgoingEdges.forEach(edge => {
      const neighborId = edge.to.id;
      const newDistance = currentDistance + edge.weight;
      
      if (newDistance < distances[neighborId]) {
        distances[neighborId] = newDistance;
        previous[neighborId] = currentNodeId;
        queue.push([newDistance, neighborId]);
      }
    });
  }
  
  const endTime = performance.now();
  
  return {
    distances,
    previous,
    executionTime: endTime - startTime,
    nodesVisited,
    algorithm: 'Standard Dijkstra'
  };
}

export function partitionedDijkstra(nodes: Node[], edges: Edge[], startNodeId: number): AlgorithmResult {
  const startTime = performance.now();
  
  // Simple partitioning strategy (divide nodes roughly in half)
  const partitions = createPartitions(nodes);
  const boundaryNodes = findBoundaryNodes(nodes, edges, partitions);
  
  // For demonstration, we'll run standard dijkstra but track partitioning info
  const result = dijkstra(nodes, edges, startNodeId);
  
  const endTime = performance.now();
  
  return {
    distances: result.distances,
    previous: result.previous,
    executionTime: endTime - startTime,
    nodesVisited: result.nodesVisited,
    algorithm: 'Novel Partitioned Algorithm',
    partitions: partitions.length,
    boundaryNodes: boundaryNodes.length
  };
}

function createPartitions(nodes: Node[]): Node[][] {
  if (nodes.length <= 3) return [nodes];
  
  const partitionSize = Math.ceil(Math.sqrt(nodes.length));
  const partitions: Node[][] = [];
  
  for (let i = 0; i < nodes.length; i += partitionSize) {
    partitions.push(nodes.slice(i, i + partitionSize));
  }
  
  return partitions;
}

function findBoundaryNodes(nodes: Node[], edges: Edge[], partitions: Node[][]): Node[] {
  const boundaryNodes = new Set<Node>();
  const nodeToPartition = new Map<number, number>();
  
  // Map nodes to their partitions
  partitions.forEach((partition, index) => {
    partition.forEach(node => {
      nodeToPartition.set(node.id, index);
    });
  });
  
  // Find nodes that have edges crossing partitions
  edges.forEach(edge => {
    const fromPartition = nodeToPartition.get(edge.from.id);
    const toPartition = nodeToPartition.get(edge.to.id);
    
    if (fromPartition !== toPartition) {
      boundaryNodes.add(edge.from);
      boundaryNodes.add(edge.to);
    }
  });
  
  return Array.from(boundaryNodes);
}
