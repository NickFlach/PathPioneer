import React from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { AlgorithmResult, Node } from '@/types/graph';

interface ResultsPanelProps {
  results: Record<string, AlgorithmResult>;
  nodes: Node[];
  isVisible: boolean;
  onClose: () => void;
}

export default function ResultsPanel({ results, nodes, isVisible, onClose }: ResultsPanelProps) {
  if (!isVisible) return null;

  const formatDistances = (distances: Record<number, number>) => {
    return Object.entries(distances)
      .filter(([nodeId, distance]) => distance !== Infinity)
      .map(([nodeId, distance]) => {
        const node = nodes.find(n => n.id === parseInt(nodeId));
        return `${node?.label}: ${distance}`;
      })
      .join(', ');
  };

  return (
    <div className="h-64 bg-slate-50 border-t border-slate-200 overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Results</h3>
          <Button
            data-testid="button-close-results"
            variant="ghost"
            size="sm"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="space-y-4">
          {Object.values(results).map(result => (
            <div key={result.algorithm} className="bg-white rounded-lg p-4 border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-slate-900" data-testid={`text-algorithm-${result.algorithm.toLowerCase().replace(/\s+/g, '-')}`}>
                  {result.algorithm}
                </h4>
                <span className="text-sm text-slate-500" data-testid={`text-execution-time-${result.algorithm.toLowerCase().replace(/\s+/g, '-')}`}>
                  {result.executionTime.toFixed(3)}ms
                </span>
              </div>
              <div className="text-sm text-slate-600 space-y-1">
                <p data-testid={`text-distances-${result.algorithm.toLowerCase().replace(/\s+/g, '-')}`}>
                  <strong>Shortest Distances:</strong> {formatDistances(result.distances)}
                </p>
                <p data-testid={`text-nodes-visited-${result.algorithm.toLowerCase().replace(/\s+/g, '-')}`}>
                  <strong>Nodes Visited:</strong> {result.nodesVisited}
                </p>
                {result.partitions && (
                  <p data-testid={`text-partitions-${result.algorithm.toLowerCase().replace(/\s+/g, '-')}`}>
                    <strong>Partitions:</strong> {result.partitions}
                  </p>
                )}
                {result.boundaryNodes && (
                  <p data-testid={`text-boundary-nodes-${result.algorithm.toLowerCase().replace(/\s+/g, '-')}`}>
                    <strong>Boundary Nodes:</strong> {result.boundaryNodes}
                  </p>
                )}
                {result.frontierNodes && result.frontierNodes.length > 0 && (
                  <p data-testid={`text-frontier-nodes-${result.algorithm.toLowerCase().replace(/\s+/g, '-')}`}>
                    <strong>Frontier Nodes:</strong> {result.frontierNodes.length} nodes
                  </p>
                )}
                {result.pivotNodes && result.pivotNodes.length > 0 && (
                  <p data-testid={`text-pivot-nodes-${result.algorithm.toLowerCase().replace(/\s+/g, '-')}`}>
                    <strong>Pivot Nodes:</strong> {result.pivotNodes.length} nodes
                  </p>
                )}
              </div>
            </div>
          ))}
          
          {/* Comparison if both algorithms ran */}
          {results.dijkstra && results.partitioned && (
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">Performance Comparison</h4>
              {(() => {
                const speedDiff = ((results.partitioned.executionTime - results.dijkstra.executionTime) / results.dijkstra.executionTime * 100);
                const faster = speedDiff < 0 ? 'Partitioned' : 'Dijkstra';
                const percentage = Math.abs(speedDiff).toFixed(1);
                
                return (
                  <>
                    <p className="text-sm text-blue-700" data-testid="text-performance-comparison">
                      <strong>{faster}</strong> was <strong>{percentage}%</strong> {speedDiff < 0 ? 'faster' : 'slower'}
                    </p>
                    <p className="text-xs text-blue-600 mt-1" data-testid="text-performance-note">
                      {speedDiff > 0 
                        ? 'The partitioned algorithm shows overhead on smaller graphs but scales better with size.' 
                        : 'The partitioned algorithm performed better on this graph structure.'}
                    </p>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      </div>
      
      {/* Algorithm Explanation */}
      {results.partitioned && (
        <div className="space-y-4 p-4 bg-slate-50 rounded-lg border">
          <h3 className="text-lg font-semibold text-slate-900">Research Algorithm Details</h3>
          <div className="space-y-3 text-sm text-slate-700">
            <p>
              <strong>Frontier Reduction Technique:</strong> This implementation follows the research paper 
              "Breaking the Sorting Barrier for Directed Single-Source Shortest Paths" (arXiv:2504.17033).
            </p>
            <p>
              <strong>How it works:</strong> The algorithm uses recursive partitioning to reduce the frontier 
              of nodes that need processing, achieving better theoretical complexity than traditional Dijkstra's algorithm.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <h4 className="font-medium text-slate-800 mb-2">Theoretical Complexity</h4>
                <ul className="space-y-1 text-xs">
                  <li>• Dijkstra: O(m + n log n)</li>
                  <li>• Partitioned: O(m log^(2/3) n)</li>
                  <li>• Breaking the sorting barrier</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-slate-800 mb-2">Key Innovation</h4>
                <ul className="space-y-1 text-xs">
                  <li>• Frontier reduction via pivots</li>
                  <li>• Bellman-Ford integration</li>
                  <li>• Recursive partitioning</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
