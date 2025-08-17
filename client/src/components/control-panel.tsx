import React from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Node, GraphMode } from '@/types/graph';

interface ControlPanelProps {
  nodes: Node[];
  mode: GraphMode;
  edgeWeight: number;
  startNode: number | null;
  selectedAlgorithm: string;
  onModeChange: (mode: GraphMode) => void;
  onEdgeWeightChange: (weight: number) => void;
  onStartNodeChange: (nodeId: number | null) => void;
  onAlgorithmChange: (algorithm: string) => void;
  onLoadPreset: (preset: string) => void;
  onClearGraph: () => void;
  onRunAlgorithm: () => void;
  isRunning: boolean;
}

export default function ControlPanel({
  nodes,
  mode,
  edgeWeight,
  startNode,
  selectedAlgorithm,
  onModeChange,
  onEdgeWeightChange,
  onStartNodeChange,
  onAlgorithmChange,
  onLoadPreset,
  onClearGraph,
  onRunAlgorithm,
  isRunning
}: ControlPanelProps) {
  return (
    <div className="w-80 bg-white border-r border-slate-200 overflow-y-auto">
      <div className="p-6 space-y-6">
        {/* Graph Builder Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Graph Builder</h2>
          
          {/* Mode Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-slate-700">Mode</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                data-testid="button-add-node-mode"
                variant={mode === 'addNode' ? 'default' : 'secondary'}
                size="sm"
                onClick={() => onModeChange('addNode')}
                className="w-full"
              >
                Add Nodes
              </Button>
              <Button
                data-testid="button-add-edge-mode"
                variant={mode === 'addEdge' ? 'default' : 'secondary'}
                size="sm"
                onClick={() => onModeChange('addEdge')}
                className="w-full"
              >
                Add Edges
              </Button>
            </div>
          </div>

          {/* Edge Weight Input */}
          {mode === 'addEdge' && (
            <div className="space-y-2">
              <Label htmlFor="edge-weight" className="text-sm font-medium text-slate-700">
                Edge Weight
              </Label>
              <Input
                id="edge-weight"
                data-testid="input-edge-weight"
                type="number"
                value={edgeWeight}
                min="1"
                max="100"
                onChange={(e) => onEdgeWeightChange(parseInt(e.target.value) || 1)}
                className="w-full"
              />
            </div>
          )}

          {/* Graph Presets */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-slate-700">Quick Examples</Label>
            <div className="space-y-2">
              <Button
                data-testid="button-preset-simple"
                variant="outline"
                size="sm"
                onClick={() => onLoadPreset('simple')}
                className="w-full justify-start"
              >
                Simple Network (5 nodes)
              </Button>
              <Button
                data-testid="button-preset-complex"
                variant="outline"
                size="sm"
                onClick={() => onLoadPreset('complex')}
                className="w-full justify-start"
              >
                Complex Network (8 nodes)
              </Button>
              <Button
                data-testid="button-preset-sparse"
                variant="outline"
                size="sm"
                onClick={() => onLoadPreset('sparse')}
                className="w-full justify-start"
              >
                Sparse Large Graph (12 nodes)
              </Button>
            </div>
          </div>

          {/* Clear Graph */}
          <Button
            data-testid="button-clear-graph"
            variant="destructive"
            size="sm"
            onClick={onClearGraph}
            className="w-full"
          >
            Clear Graph
          </Button>
        </div>

        {/* Algorithm Settings */}
        <div className="space-y-4 border-t border-slate-200 pt-6">
          <h2 className="text-lg font-semibold text-slate-900">Algorithm Settings</h2>
          
          {/* Start Node Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-700">Start Node</Label>
            <Select 
              value={startNode?.toString() || ''} 
              onValueChange={(value) => onStartNodeChange(value ? parseInt(value) : null)}
            >
              <SelectTrigger data-testid="select-start-node">
                <SelectValue placeholder="Select start node..." />
              </SelectTrigger>
              <SelectContent>
                {nodes.map(node => (
                  <SelectItem key={node.id} value={node.id.toString()}>
                    Node {node.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Algorithm Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-700">Algorithm</Label>
            <RadioGroup value={selectedAlgorithm} onValueChange={onAlgorithmChange}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem 
                  value="dijkstra" 
                  id="dijkstra"
                  data-testid="radio-dijkstra" 
                />
                <Label htmlFor="dijkstra" className="text-sm">Standard Dijkstra</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem 
                  value="partitioned" 
                  id="partitioned"
                  data-testid="radio-partitioned" 
                />
                <Label htmlFor="partitioned" className="text-sm">Novel Partitioned Algorithm</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem 
                  value="both" 
                  id="both"
                  data-testid="radio-both" 
                />
                <Label htmlFor="both" className="text-sm">Compare Both</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Run Button */}
          <Button
            data-testid="button-run-algorithm"
            onClick={onRunAlgorithm}
            disabled={nodes.length === 0 || startNode === null || isRunning}
            className="w-full"
            size="lg"
          >
            {isRunning ? 'Running...' : 'Run Algorithm'}
          </Button>
        </div>
      </div>
    </div>
  );
}
