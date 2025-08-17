import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HelpModal({ isOpen, onClose }: HelpModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="modal-help">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>How to Use</DialogTitle>
            <Button
              data-testid="button-close-help"
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              <X className="w-6 h-6" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-4 text-sm text-slate-600">
          <div>
            <h3 className="font-medium text-slate-900 mb-2">Building Graphs</h3>
            <ul className="space-y-1 list-disc list-inside ml-4">
              <li>Select "Add Nodes" mode and click on the canvas to create nodes</li>
              <li>Switch to "Add Edges" mode, set weight, and click two nodes to connect them</li>
              <li>Use the preset examples for quick testing</li>
              <li>Right-click nodes or edges to delete them</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium text-slate-900 mb-2">Running Algorithms</h3>
            <ul className="space-y-1 list-disc list-inside ml-4">
              <li>Select a start node from the dropdown</li>
              <li>Choose which algorithm(s) to run</li>
              <li>Click "Run Algorithm" to see the shortest paths</li>
              <li>Compare execution times and performance metrics</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium text-slate-900 mb-2">Algorithm Comparison</h3>
            <ul className="space-y-1 list-disc list-inside ml-4">
              <li><strong>Standard Dijkstra:</strong> Classic O(E log V) shortest path algorithm</li>
              <li><strong>Novel Partitioned:</strong> Research-based O(m log^(2/3) n) algorithm</li>
              <li>The partitioned algorithm excels on very large, sparse graphs</li>
              <li>For smaller graphs, overhead may make it slower than Dijkstra</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
