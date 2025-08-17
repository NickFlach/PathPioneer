import React, { useState, useCallback } from 'react';
import { Zap, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GraphCanvas from '@/components/graph-canvas';
import ControlPanel from '@/components/control-panel';
import ResultsPanel from '@/components/results-panel';
import HelpModal from '@/components/help-modal';
import { Node, Edge, GraphMode, AlgorithmResult } from '@/types/graph';
import { dijkstra, partitionedDijkstra } from '@/lib/algorithms';
import { createSimplePreset, createComplexPreset, createSparsePreset } from '@/lib/graph-utils';

export default function Home() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [mode, setMode] = useState<GraphMode>('addNode');
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [startNode, setStartNode] = useState<number | null>(null);
  const [edgeWeight, setEdgeWeight] = useState(1);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('dijkstra');
  const [results, setResults] = useState<Record<string, AlgorithmResult>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [nextNodeId, setNextNodeId] = useState(0);

  const handleAddNode = useCallback((x: number, y: number) => {
    const node: Node = {
      id: nextNodeId,
      x,
      y,
      label: String.fromCharCode(65 + nodes.length % 26) // A, B, C, etc.
    };
    
    setNodes(prev => [...prev, node]);
    setNextNodeId(prev => prev + 1);
  }, [nextNodeId, nodes.length]);

  const handleAddEdge = useCallback((from: Node, to: Node) => {
    // Check if edge already exists
    const existingEdge = edges.find(edge => 
      (edge.from === from && edge.to === to) ||
      (edge.from === to && edge.to === from)
    );
    
    if (!existingEdge) {
      setEdges(prev => [...prev, { from, to, weight: edgeWeight }]);
    }
  }, [edges, edgeWeight]);

  const handleDeleteNode = useCallback((node: Node) => {
    setNodes(prev => prev.filter(n => n !== node));
    setEdges(prev => prev.filter(e => e.from !== node && e.to !== node));
    if (selectedNode === node) setSelectedNode(null);
    if (startNode === node.id) setStartNode(null);
  }, [selectedNode, startNode]);

  const handleDeleteEdge = useCallback((edge: Edge) => {
    setEdges(prev => prev.filter(e => e !== edge));
  }, []);

  const handleLoadPreset = useCallback((preset: string) => {
    let graph;
    switch (preset) {
      case 'simple':
        graph = createSimplePreset();
        break;
      case 'complex':
        graph = createComplexPreset();
        break;
      case 'sparse':
        graph = createSparsePreset();
        break;
      default:
        return;
    }
    
    setNodes(graph.nodes);
    setEdges(graph.edges);
    setNextNodeId(graph.nodes.length);
    setSelectedNode(null);
    setStartNode(null);
    setResults({});
    setShowResults(false);
  }, []);

  const handleClearGraph = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setNextNodeId(0);
    setSelectedNode(null);
    setStartNode(null);
    setResults({});
    setShowResults(false);
  }, []);

  const handleRunAlgorithm = useCallback(async () => {
    if (nodes.length === 0 || startNode === null) return;
    
    setIsRunning(true);
    setResults({});
    
    // Small delay to show loading state
    await new Promise(resolve => setTimeout(resolve, 100));
    
    try {
      const newResults: Record<string, AlgorithmResult> = {};
      
      if (selectedAlgorithm === 'dijkstra' || selectedAlgorithm === 'both') {
        newResults.dijkstra = dijkstra(nodes, edges, startNode);
      }
      
      if (selectedAlgorithm === 'partitioned' || selectedAlgorithm === 'both') {
        newResults.partitioned = partitionedDijkstra(nodes, edges, startNode);
      }
      
      setResults(newResults);
      setShowResults(true);
    } catch (error) {
      console.error('Error running algorithm:', error);
    } finally {
      setIsRunning(false);
    }
  }, [nodes, edges, startNode, selectedAlgorithm]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-slate-900">Shortest Path Visualizer</h1>
              <p className="text-sm text-slate-500">Compare Dijkstra vs Novel Partitioned Algorithm</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              data-testid="button-show-help"
              variant="ghost"
              size="sm"
              onClick={() => setShowHelp(true)}
            >
              <HelpCircle className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Control Panel */}
        <ControlPanel
          nodes={nodes}
          mode={mode}
          edgeWeight={edgeWeight}
          startNode={startNode}
          selectedAlgorithm={selectedAlgorithm}
          onModeChange={setMode}
          onEdgeWeightChange={setEdgeWeight}
          onStartNodeChange={setStartNode}
          onAlgorithmChange={setSelectedAlgorithm}
          onLoadPreset={handleLoadPreset}
          onClearGraph={handleClearGraph}
          onRunAlgorithm={handleRunAlgorithm}
          isRunning={isRunning}
        />

        {/* Visualization Area */}
        <div className="flex-1 flex flex-col">
          <GraphCanvas
            nodes={nodes}
            edges={edges}
            mode={mode}
            selectedNode={selectedNode}
            startNode={startNode}
            edgeWeight={edgeWeight}
            results={results}
            onAddNode={handleAddNode}
            onAddEdge={handleAddEdge}
            onSelectNode={setSelectedNode}
            onDeleteNode={handleDeleteNode}
            onDeleteEdge={handleDeleteEdge}
          />

          {/* Loading Overlay */}
          {isRunning && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-3"></div>
                <p className="text-sm text-slate-600">Running algorithm...</p>
              </div>
            </div>
          )}

          {/* Results Panel */}
          <ResultsPanel
            results={results}
            nodes={nodes}
            isVisible={showResults}
            onClose={() => setShowResults(false)}
          />
        </div>
      </div>

      {/* Help Modal */}
      <HelpModal
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
      />
    </div>
  );
}
