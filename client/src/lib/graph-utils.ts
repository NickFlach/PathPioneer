import { Node, Edge, Graph } from '@/types/graph';

export function getNodeAt(x: number, y: number, nodes: Node[], nodeRadius: number = 20): Node | null {
  return nodes.find(node => {
    const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
    return distance <= nodeRadius;
  }) || null;
}

export function getEdgeAt(x: number, y: number, edges: Edge[], tolerance: number = 10): Edge | null {
  return edges.find(edge => {
    const d = distanceToLineSegment(x, y, edge.from.x, edge.from.y, edge.to.x, edge.to.y);
    return d <= tolerance;
  }) || null;
}

export function distanceToLineSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  
  if (length === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
  
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (length * length)));
  const projectionX = x1 + t * dx;
  const projectionY = y1 + t * dy;
  
  return Math.sqrt((px - projectionX) ** 2 + (py - projectionY) ** 2);
}

export function reconstructPath(previous: Record<number, number | null>, startNodeId: number, endNodeId: number): number[] {
  const path: number[] = [];
  let current: number | null = endNodeId;
  
  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }
  
  return path;
}

export function createSimplePreset(): Graph {
  const nodes: Node[] = [
    { id: 0, x: 150, y: 100, label: 'A' },
    { id: 1, x: 300, y: 100, label: 'B' },
    { id: 2, x: 150, y: 250, label: 'C' },
    { id: 3, x: 300, y: 250, label: 'D' },
    { id: 4, x: 225, y: 175, label: 'E' }
  ];
  
  const edges: Edge[] = [
    { from: nodes[0], to: nodes[1], weight: 10 },
    { from: nodes[0], to: nodes[2], weight: 3 },
    { from: nodes[1], to: nodes[2], weight: 1 },
    { from: nodes[1], to: nodes[3], weight: 2 },
    { from: nodes[2], to: nodes[1], weight: 4 },
    { from: nodes[2], to: nodes[3], weight: 8 },
    { from: nodes[2], to: nodes[4], weight: 2 },
    { from: nodes[3], to: nodes[4], weight: 7 },
    { from: nodes[4], to: nodes[3], weight: 9 }
  ];
  
  return { nodes, edges };
}

export function createComplexPreset(): Graph {
  const nodes: Node[] = [
    { id: 0, x: 100, y: 80, label: 'A' },
    { id: 1, x: 250, y: 80, label: 'B' },
    { id: 2, x: 400, y: 80, label: 'C' },
    { id: 3, x: 100, y: 180, label: 'D' },
    { id: 4, x: 250, y: 180, label: 'E' },
    { id: 5, x: 400, y: 180, label: 'F' },
    { id: 6, x: 175, y: 280, label: 'G' },
    { id: 7, x: 325, y: 280, label: 'H' }
  ];
  
  const edges: Edge[] = [
    { from: nodes[0], to: nodes[1], weight: 5 },
    { from: nodes[1], to: nodes[2], weight: 3 },
    { from: nodes[0], to: nodes[3], weight: 9 },
    { from: nodes[1], to: nodes[4], weight: 2 },
    { from: nodes[2], to: nodes[5], weight: 4 },
    { from: nodes[3], to: nodes[4], weight: 6 },
    { from: nodes[4], to: nodes[5], weight: 7 },
    { from: nodes[3], to: nodes[6], weight: 8 },
    { from: nodes[4], to: nodes[6], weight: 3 },
    { from: nodes[4], to: nodes[7], weight: 1 },
    { from: nodes[5], to: nodes[7], weight: 5 },
    { from: nodes[6], to: nodes[7], weight: 4 }
  ];
  
  return { nodes, edges };
}

export function createSparsePreset(): Graph {
  const cols = 4;
  const rows = 3;
  const spacing = 120;
  const offsetX = 100;
  const offsetY = 80;
  
  const nodes: Node[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      nodes.push({
        id: row * cols + col,
        x: offsetX + col * spacing,
        y: offsetY + row * spacing,
        label: String.fromCharCode(65 + row * cols + col)
      });
    }
  }
  
  const edges: Edge[] = [];
  // Create consistent sparse connections
  const edgeWeights = [4, 7, 2, 9, 5, 3, 8, 6, 1, 12, 15, 8];
  let weightIndex = 0;
  
  for (let i = 0; i < nodes.length; i++) {
    // Connect to right neighbor (not last column)
    if ((i + 1) % cols !== 0 && i + 1 < nodes.length) {
      edges.push({ from: nodes[i], to: nodes[i + 1], weight: edgeWeights[weightIndex++ % edgeWeights.length] });
    }
    // Connect to bottom neighbor (not last row)
    if (i + cols < nodes.length) {
      edges.push({ from: nodes[i], to: nodes[i + cols], weight: edgeWeights[weightIndex++ % edgeWeights.length] });
    }
  }
  
  // Add some specific long-distance connections for interesting paths
  const longDistanceConnections = [
    { from: 0, to: 11, weight: 10 }, // A to L
    { from: 2, to: 9, weight: 6 },   // C to J
    { from: 5, to: 8, weight: 3 },   // F to I
    { from: 1, to: 10, weight: 13 }  // B to K
  ];
  
  longDistanceConnections.forEach(conn => {
    if (nodes[conn.from] && nodes[conn.to]) {
      edges.push({ from: nodes[conn.from], to: nodes[conn.to], weight: conn.weight });
    }
  });
  
  return { nodes, edges };
}
