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
  
  // Create partitions based on the research algorithm approach
  const partitions = createPartitions(nodes);
  const nodeToPartition = createNodeToPartitionMap(nodes, partitions);
  const boundaryNodes = findBoundaryNodes(nodes, edges, partitions);
  
  // Build supergraph with intra-partition shortest paths and cross-partition edges
  const supergraph = buildSupergraph(nodes, edges, partitions, boundaryNodes, nodeToPartition, startNodeId);
  
  // Run Dijkstra on the supergraph from the start node
  const supergraphResult = dijkstraOnSupergraph(supergraph, startNodeId);
  
  const endTime = performance.now();
  
  return {
    distances: supergraphResult.distances,
    previous: supergraphResult.previous,
    executionTime: endTime - startTime,
    nodesVisited: supergraphResult.nodesVisited,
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

function dijkstraOnSupergraph(supergraph: SuperGraph, startNodeId: number): AlgorithmResult {
  const startTime = performance.now();
  
  const distances: Record<number, number> = {};
  const previous: Record<number, number | null> = {};
  const visited = new Set<number>();
  const queue: [number, number][] = [];
  
  // Initialize distances for supergraph nodes
  supergraph.nodes.forEach(nodeId => {
    distances[nodeId] = nodeId === startNodeId ? 0 : Infinity;
    previous[nodeId] = null;
  });
  
  queue.push([0, startNodeId]);
  let nodesVisited = 0;
  
  while (queue.length > 0) {
    queue.sort((a, b) => a[0] - b[0]);
    const [currentDistance, currentNodeId] = queue.shift()!;
    
    if (visited.has(currentNodeId)) continue;
    visited.add(currentNodeId);
    nodesVisited++;
    
    const outgoingEdges = supergraph.edges.filter(e => e.from === currentNodeId);
    
    outgoingEdges.forEach(edge => {
      const neighborId = edge.to;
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
    algorithm: 'Novel Partitioned Algorithm'
  };
}
