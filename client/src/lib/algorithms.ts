import { Node, Edge, AlgorithmResult, AlgorithmStep } from '@/types/graph';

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
  const n = nodes.length;
  
  // Research paper parameters: k = ⌊log^(1/3)(n)⌋, t = ⌊log^(2/3)(n)⌋
  const k = Math.max(1, Math.floor(Math.pow(Math.log2(n), 1/3)));
  const t = Math.max(1, Math.floor(Math.pow(Math.log2(n), 2/3)));
  
  // Implementation of the main recursive partitioning algorithm
  const result = recursivePartitionedSSOP(nodes, edges, startNodeId, k, t);
  
  const endTime = performance.now();
  
  return {
    distances: result.distances,
    previous: result.previous,
    executionTime: endTime - startTime,
    nodesVisited: result.nodesVisited,
    algorithm: 'Novel Partitioned Algorithm (Research-Based)',
    partitions: result.partitions,
    boundaryNodes: result.boundaryNodes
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

function createNodeToPartitionMap(nodes: Node[], partitions: Node[][]): Map<number, number> {
  const nodeToPartition = new Map<number, number>();
  
  partitions.forEach((partition, index) => {
    partition.forEach(node => {
      nodeToPartition.set(node.id, index);
    });
  });
  
  return nodeToPartition;
}

function findBoundaryNodes(nodes: Node[], edges: Edge[], partitions: Node[][]): Node[] {
  const boundaryNodes = new Set<Node>();
  const nodeToPartition = createNodeToPartitionMap(nodes, partitions);
  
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

interface SuperGraphEdge {
  from: number;
  to: number;
  weight: number;
}

interface SuperGraph {
  nodes: Set<number>;
  edges: SuperGraphEdge[];
}

function buildSupergraph(
  nodes: Node[], 
  edges: Edge[], 
  partitions: Node[][], 
  boundaryNodes: Node[], 
  nodeToPartition: Map<number, number>,
  startNodeId: number
): SuperGraph {
  const supergraph: SuperGraph = {
    nodes: new Set(),
    edges: []
  };
  
  const boundaryNodeIds = new Set(boundaryNodes.map(n => n.id));
  
  // Add all boundary nodes to supergraph  
  boundaryNodes.forEach(node => {
    supergraph.nodes.add(node.id);
  });
  
  // Also add start node if it's not a boundary node
  const startNode = nodes.find(n => n.id === startNodeId);
  if (startNode && !boundaryNodeIds.has(startNodeId)) {
    supergraph.nodes.add(startNodeId);
    
    // Connect start node to boundary nodes in its partition
    const startPartition = nodeToPartition.get(startNodeId);
    if (startPartition !== undefined) {
      const startPartitionNodes = partitions[startPartition];
      const startPartitionBoundaryNodes = startPartitionNodes.filter(node => boundaryNodeIds.has(node.id));
      const partitionEdges = edges.filter(edge => 
        startPartitionNodes.includes(edge.from) && startPartitionNodes.includes(edge.to)
      );
      
      if (startPartitionBoundaryNodes.length > 0) {
        const result = dijkstra(startPartitionNodes, partitionEdges, startNodeId);
        
        startPartitionBoundaryNodes.forEach(boundaryNode => {
          if (result.distances[boundaryNode.id] !== Infinity) {
            supergraph.edges.push({
              from: startNodeId,
              to: boundaryNode.id,
              weight: result.distances[boundaryNode.id]
            });
          }
        });
      }
    }
  }
  
  // For each partition, find shortest paths between boundary nodes within that partition
  partitions.forEach(partition => {
    const partitionBoundaryNodes = partition.filter(node => boundaryNodeIds.has(node.id));
    
    if (partitionBoundaryNodes.length < 2) return;
    
    // Create subgraph for this partition
    const partitionNodes = partition;
    const partitionEdges = edges.filter(edge => 
      partition.includes(edge.from) && partition.includes(edge.to)
    );
    
    // Run Dijkstra from each boundary node in this partition
    partitionBoundaryNodes.forEach(startNode => {
      const result = dijkstra(partitionNodes, partitionEdges, startNode.id);
      
      // Add edges to other boundary nodes in supergraph
      partitionBoundaryNodes.forEach(endNode => {
        if (startNode.id !== endNode.id && result.distances[endNode.id] !== Infinity) {
          supergraph.edges.push({
            from: startNode.id,
            to: endNode.id,
            weight: result.distances[endNode.id]
          });
        }
      });
    });
  });
  
  // Add cross-partition edges (bridges between partitions)
  edges.forEach(edge => {
    const fromPartition = nodeToPartition.get(edge.from.id);
    const toPartition = nodeToPartition.get(edge.to.id);
    
    if (fromPartition !== toPartition) {
      supergraph.edges.push({
        from: edge.from.id,
        to: edge.to.id,
        weight: edge.weight
      });
    }
  });
  
  return supergraph;
}

// Core recursive partitioned SSSP algorithm from the research paper
function recursivePartitionedSSOP(
  nodes: Node[], 
  edges: Edge[], 
  startNodeId: number, 
  k: number, 
  t: number
): AlgorithmResult {
  const n = nodes.length;
  
  // Initialize distance estimates
  const distances: Record<number, number> = {};
  const previous: Record<number, number | null> = {};
  let nodesVisited = 0;
  let partitionCount = 0;
  let boundaryNodeCount = 0;
  const allFrontierNodes = new Set<number>();
  const allPivotNodes = new Set<number>();
  const algorithmSteps: AlgorithmStep[] = [];
  
  nodes.forEach(node => {
    distances[node.id] = node.id === startNodeId ? 0 : Infinity;
    previous[node.id] = null;
  });
  
  // Base case: small graphs use standard Dijkstra
  if (n <= t) {
    const result = dijkstra(nodes, edges, startNodeId);
    return {
      distances: result.distances,
      previous: result.previous,
      executionTime: 0,
      nodesVisited: result.nodesVisited,
      algorithm: 'Novel Partitioned Algorithm (Research-Based)',
      partitions: 1,
      boundaryNodes: 0,
      frontierNodes: [],
      pivotNodes: [],
      algorithmSteps: [{
        level: 0,
        description: `Base case: Used standard Dijkstra on ${n} nodes`,
        frontierSize: 0,
        pivotCount: 0,
        nodesProcessed: result.nodesVisited
      }]
    };
  }
  
  // Recursive divide-and-conquer with frontier reduction
  const levels = Math.ceil(Math.log2(n) / t);
  
  for (let level = 0; level < levels; level++) {
    const upperBound = Math.pow(2, level * t);
    
    // Find vertices to process at this level
    const currentVertices = nodes.filter(node => distances[node.id] < upperBound);
    
    if (currentVertices.length === 0) continue;
    
    // Apply frontier reduction technique
    const frontierResult = applyFrontierReduction(
      currentVertices, 
      edges, 
      distances, 
      previous, 
      k, 
      t, 
      startNodeId
    );
    
    nodesVisited += frontierResult.nodesVisited;
    partitionCount += frontierResult.partitions;
    boundaryNodeCount += frontierResult.boundaryNodes;
    
    // Track frontier and pivot nodes
    frontierResult.frontierNodes?.forEach(id => allFrontierNodes.add(id));
    frontierResult.pivotNodes?.forEach(id => allPivotNodes.add(id));
    
    // Record this step
    algorithmSteps.push({
      level: level + 1,
      description: `Level ${level + 1}: Processed ${currentVertices.length} vertices, reduced frontier from ${frontierResult.frontierNodes?.length || 0} to ${frontierResult.pivotNodes?.length || 0} pivots`,
      frontierSize: frontierResult.frontierNodes?.length || 0,
      pivotCount: frontierResult.pivotNodes?.length || 0,
      nodesProcessed: frontierResult.nodesVisited
    });
    
    // Update distances and previous pointers
    Object.assign(distances, frontierResult.distances);
    Object.assign(previous, frontierResult.previous);
  }
  
  return {
    distances,
    previous,
    executionTime: 0,
    nodesVisited,
    algorithm: 'Novel Partitioned Algorithm (Research-Based)',
    partitions: partitionCount,
    boundaryNodes: boundaryNodeCount,
    frontierNodes: Array.from(allFrontierNodes),
    pivotNodes: Array.from(allPivotNodes),
    algorithmSteps
  };
}

// Frontier reduction technique - core innovation from the paper
function applyFrontierReduction(
  vertices: Node[],
  edges: Edge[],
  distances: Record<number, number>,
  previous: Record<number, number | null>,
  k: number,
  t: number,
  startNodeId: number
): {
  distances: Record<number, number>;
  previous: Record<number, number | null>;
  nodesVisited: number;
  partitions: number;
  boundaryNodes: number;
  frontierNodes: number[];
  pivotNodes: number[];
} {
  let nodesVisited = 0;
  
  // Find incomplete vertices (those with suboptimal distance estimates)
  const incompleteVertices = vertices.filter(v => {
    // A vertex is incomplete if there might be a shorter path
    const currentDist = distances[v.id];
    if (currentDist === Infinity) return true;
    
    // Check if any incoming edge could provide a shorter path
    const incomingEdges = edges.filter(e => e.to.id === v.id);
    return incomingEdges.some(e => 
      distances[e.from.id] !== Infinity && 
      distances[e.from.id] + e.weight < currentDist
    );
  });
  
  // Create frontier S of vertices that incomplete vertices depend on
  const frontier = new Set<number>();
  incompleteVertices.forEach(v => {
    const incomingEdges = edges.filter(e => e.to.id === v.id);
    incomingEdges.forEach(e => {
      if (distances[e.from.id] !== Infinity) {
        frontier.add(e.from.id);
      }
    });
  });
  
  const frontierArray = Array.from(frontier);
  const U_tilde = incompleteVertices;
  let pivots: number[] = [];
  
  // Apply the frontier reduction technique from the paper
  if (U_tilde.length > k * frontierArray.length) {
    // Case 1: Frontier is already small enough
    // Process frontier vertices with standard approach
    frontierArray.forEach(vertexId => {
      const vertex = vertices.find(v => v.id === vertexId);
      if (vertex) {
        relaxOutgoingEdges(vertex, edges, distances, previous);
        nodesVisited++;
      }
    });
  } else {
    // Case 2: Use Bellman-Ford steps to reduce frontier
    pivots = findPivots(frontierArray, vertices, edges, distances, k);
    
    // Run k Bellman-Ford steps from frontier vertices
    for (let step = 0; step < k; step++) {
      frontierArray.forEach(vertexId => {
        const vertex = vertices.find(v => v.id === vertexId);
        if (vertex) {
          relaxOutgoingEdges(vertex, edges, distances, previous);
          nodesVisited++;
        }
      });
    }
    
    // Reduce frontier to pivots only
    pivots.forEach(vertexId => {
      const vertex = vertices.find(v => v.id === vertexId);
      if (vertex) {
        relaxOutgoingEdges(vertex, edges, distances, previous);
        nodesVisited++;
      }
    });
  }
  
  return {
    distances: { ...distances },
    previous: { ...previous },
    nodesVisited,
    partitions: Math.ceil(vertices.length / k),
    boundaryNodes: frontierArray.length,
    frontierNodes: frontierArray,
    pivotNodes: pivots || []
  };
}

// Find pivot vertices - those with large shortest path trees
function findPivots(
  frontier: number[],
  vertices: Node[],
  edges: Edge[],
  distances: Record<number, number>,
  k: number
): number[] {
  const pivots: number[] = [];
  
  frontier.forEach(vertexId => {
    // Count reachable vertices from this frontier vertex
    const reachableCount = countReachableVertices(vertexId, vertices, edges, k);
    
    if (reachableCount >= k) {
      pivots.push(vertexId);
    }
  });
  
  return pivots;
}

// Count vertices reachable within k steps
function countReachableVertices(
  startId: number,
  vertices: Node[],
  edges: Edge[],
  maxSteps: number
): number {
  const visited = new Set<number>();
  const queue: [number, number][] = [[startId, 0]]; // [vertexId, steps]
  
  while (queue.length > 0) {
    const [currentId, steps] = queue.shift()!;
    
    if (visited.has(currentId) || steps > maxSteps) continue;
    visited.add(currentId);
    
    const outgoingEdges = edges.filter(e => e.from.id === currentId);
    outgoingEdges.forEach(edge => {
      if (!visited.has(edge.to.id)) {
        queue.push([edge.to.id, steps + 1]);
      }
    });
  }
  
  return visited.size;
}

// Relax all outgoing edges from a vertex
function relaxOutgoingEdges(
  vertex: Node,
  edges: Edge[],
  distances: Record<number, number>,
  previous: Record<number, number | null>
): void {
  const outgoingEdges = edges.filter(e => e.from.id === vertex.id);
  
  outgoingEdges.forEach(edge => {
    const newDistance = distances[vertex.id] + edge.weight;
    
    if (newDistance < distances[edge.to.id]) {
      distances[edge.to.id] = newDistance;
      previous[edge.to.id] = vertex.id;
    }
  });
}
