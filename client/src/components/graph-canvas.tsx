import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Node, Edge, GraphMode, AlgorithmResult } from '@/types/graph';
import { getNodeAt, getEdgeAt, reconstructPath } from '@/lib/graph-utils';

interface GraphCanvasProps {
  nodes: Node[];
  edges: Edge[];
  mode: GraphMode;
  selectedNode: Node | null;
  startNode: number | null;
  edgeWeight: number;
  results: Record<string, AlgorithmResult>;
  onAddNode: (x: number, y: number) => void;
  onAddEdge: (from: Node, to: Node) => void;
  onSelectNode: (node: Node | null) => void;
  onDeleteNode: (node: Node) => void;
  onDeleteEdge: (edge: Edge) => void;
}

export default function GraphCanvas({
  nodes,
  edges,
  mode,
  selectedNode,
  startNode,
  edgeWeight,
  results,
  onAddNode,
  onAddEdge,
  onSelectNode,
  onDeleteNode,
  onDeleteEdge
}: GraphCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const nodeRadius = 20;

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const container = canvas.parentElement;
    if (!container) return;
    
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    canvas.width = width;
    canvas.height = height;
    setCanvasSize({ width, height });
  }, []);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [resizeCanvas]);

  const drawNode = useCallback((ctx: CanvasRenderingContext2D, node: Node, color = '#2563eb', textColor = 'white', strokeColor = '#1e40af', strokeWidth = 2) => {
    // Node circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
    
    // Node label
    ctx.fillStyle = textColor;
    ctx.font = 'bold 14px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.label, node.x, node.y);
  }, [nodeRadius]);

  const drawNodeHighlight = useCallback((ctx: CanvasRenderingContext2D, node: Node) => {
    ctx.beginPath();
    ctx.arc(node.x, node.y, nodeRadius + 5, 0, 2 * Math.PI);
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 3;
    ctx.stroke();
  }, [nodeRadius]);

  const drawEdge = useCallback((ctx: CanvasRenderingContext2D, edge: Edge, color = '#64748b', width = 2) => {
    const fromX = edge.from.x;
    const fromY = edge.from.y;
    const toX = edge.to.x;
    const toY = edge.to.y;
    
    // Calculate edge endpoints (not center to center)
    const angle = Math.atan2(toY - fromY, toX - fromX);
    const startX = fromX + Math.cos(angle) * nodeRadius;
    const startY = fromY + Math.sin(angle) * nodeRadius;
    const endX = toX - Math.cos(angle) * nodeRadius;
    const endY = toY - Math.sin(angle) * nodeRadius;
    
    // Draw line
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    
    // Draw arrowhead
    const arrowLength = 10;
    const arrowAngle = Math.PI / 6;
    
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - arrowLength * Math.cos(angle - arrowAngle),
      endY - arrowLength * Math.sin(angle - arrowAngle)
    );
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - arrowLength * Math.cos(angle + arrowAngle),
      endY - arrowLength * Math.sin(angle + arrowAngle)
    );
    ctx.stroke();
    
    // Draw weight
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    
    ctx.fillStyle = 'white';
    ctx.fillRect(midX - 12, midY - 8, 24, 16);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(midX - 12, midY - 8, 24, 16);
    
    ctx.fillStyle = '#1e293b';
    ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(edge.weight.toString(), midX, midY);
  }, [nodeRadius]);

  const highlightPath = useCallback((ctx: CanvasRenderingContext2D, path: number[]) => {
    for (let i = 0; i < path.length - 1; i++) {
      const fromNode = nodes.find(n => n.id === path[i]);
      const toNode = nodes.find(n => n.id === path[i + 1]);
      const edge = edges.find(e => e.from === fromNode && e.to === toNode);
      
      if (edge) {
        drawEdge(ctx, edge, '#059669', 4);
      }
    }
    
    // Highlight path nodes
    path.forEach(nodeId => {
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        drawNode(ctx, node, nodeId === startNode ? '#dc2626' : '#059669');
      }
    });
  }, [nodes, edges, startNode, drawNode, drawEdge]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw edges
    edges.forEach(edge => {
      drawEdge(ctx, edge);
    });
    
    // Draw nodes with special styling for algorithm visualization
    nodes.forEach(node => {
      let nodeColor = '#2563eb'; // Default blue
      let strokeColor = '#1e40af';
      let strokeWidth = 2;
      
      // Check if this is the start node
      if (node.id === startNode) {
        nodeColor = '#dc2626'; // Red for start node
        strokeColor = '#b91c1c';
      }
      
      // Check if node has special roles in partitioned algorithm
      const partitionedResult = results.partitioned;
      if (partitionedResult) {
        if (partitionedResult.frontierNodes?.includes(node.id)) {
          nodeColor = '#f59e0b'; // Orange for frontier nodes
          strokeColor = '#d97706';
          strokeWidth = 3;
        }
        if (partitionedResult.pivotNodes?.includes(node.id)) {
          nodeColor = '#7c3aed'; // Purple for pivot nodes
          strokeColor = '#6d28d9';
          strokeWidth = 4;
        }
      }
      
      drawNode(ctx, node, nodeColor, 'white', strokeColor, strokeWidth);
    });
    
    // Highlight selected node
    if (selectedNode) {
      drawNodeHighlight(ctx, selectedNode);
    }
    
    // Highlight shortest paths if results exist
    const result = results.dijkstra || results.partitioned;
    if (result && startNode !== null) {
      nodes.forEach(node => {
        if (node.id !== startNode && result.distances[node.id] !== Infinity) {
          const path = reconstructPath(result.previous, startNode, node.id);
          highlightPath(ctx, path);
        }
      });
    }
  }, [nodes, edges, selectedNode, startNode, results, drawNode, drawEdge, drawNodeHighlight, highlightPath]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (mode === 'addNode') {
      // Check if too close to existing nodes
      const tooClose = nodes.some(node => {
        const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
        return distance < nodeRadius * 2.5;
      });
      
      if (!tooClose) {
        onAddNode(x, y);
      }
    } else if (mode === 'addEdge') {
      const clickedNode = getNodeAt(x, y, nodes, nodeRadius);
      if (clickedNode) {
        if (!selectedNode) {
          onSelectNode(clickedNode);
        } else if (clickedNode !== selectedNode) {
          onAddEdge(selectedNode, clickedNode);
          onSelectNode(null);
        }
      }
    }
  }, [mode, nodes, selectedNode, nodeRadius, onAddNode, onAddEdge, onSelectNode]);

  const handleCanvasRightClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (mode === 'addEdge' && selectedNode) {
      onSelectNode(null);
      return;
    }

    // Delete node or edge
    const clickedNode = getNodeAt(x, y, nodes, nodeRadius);
    if (clickedNode) {
      onDeleteNode(clickedNode);
    } else {
      const clickedEdge = getEdgeAt(x, y, edges);
      if (clickedEdge) {
        onDeleteEdge(clickedEdge);
      }
    }
  }, [mode, nodes, edges, selectedNode, nodeRadius, onSelectNode, onDeleteNode, onDeleteEdge]);

  const getInstructions = () => {
    if (mode === 'addNode') {
      return 'Click anywhere on the canvas to add nodes.';
    } else if (mode === 'addEdge') {
      if (selectedNode) {
        return 'Click another node to create an edge. Right-click to cancel.';
      } else {
        return 'Click a node, then click another node to create a weighted edge.';
      }
    }
    return '';
  };

  return (
    <div className="flex-1 relative bg-white">
      <canvas
        ref={canvasRef}
        data-testid="graph-canvas"
        className={`w-full h-full ${mode === 'addNode' ? 'cursor-crosshair' : 'cursor-pointer'}`}
        onClick={handleCanvasClick}
        onContextMenu={handleCanvasRightClick}
      />
      
      {/* Canvas Instructions Overlay */}
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 border border-slate-200 max-w-sm">
        <p className="text-sm text-slate-600">{getInstructions()}</p>
      </div>
      
      {/* Algorithm Legend */}
      {results.partitioned && (
        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-3 border border-slate-200">
          <h4 className="text-sm font-semibold text-slate-900 mb-2">Node Types</h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-600 border-2 border-red-800"></div>
              <span className="text-slate-600">Start Node</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-amber-500 border-2 border-amber-600"></div>
              <span className="text-slate-600">Frontier Nodes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-violet-600 border-2 border-violet-700"></div>
              <span className="text-slate-600">Pivot Nodes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-600 border-2 border-blue-700"></div>
              <span className="text-slate-600">Regular Nodes</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
