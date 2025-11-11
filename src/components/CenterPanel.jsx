import React, { useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Handle,
  Position
} from 'reactflow';
import 'reactflow/dist/style.css';
import { pipelineNodes, pipelineEdges } from '../data/pipelineNodes';
import './CenterPanel.css';

// Custom node component matching Figma design
function CustomNode({ data, selected }) {
  return (
    <div className="dag-node-wrapper">
      {/* Connection handles */}
      <Handle
        type="target"
        position={Position.Left}
        style={{ opacity: 0 }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{ opacity: 0 }}
      />

      {/* Node label above */}
      <div className="node-label-top">
        <span className="node-label-text">Streaming table</span>
      </div>

      {/* Node container */}
      <div className={`dag-node-container ${selected ? 'selected' : ''}`}>
        {/* Inner container with padding */}
        <div className="dag-node-inner">
          {/* Top content row */}
          <div className="dag-node-top">
            {/* Icon slot */}
            <div className="dag-node-icon-slot">
              <svg width="16" height="16" viewBox="0 0 16 16" className="dag-node-icon">
                <rect x="2" y="3" width="12" height="10" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </div>

            {/* Table name */}
            <p className="dag-node-title">{data.label}</p>

            {/* Status icon slot */}
            <div className="dag-node-status-slot">
              <svg width="16" height="16" viewBox="0 0 16 16" className="dag-node-status-icon">
                <circle cx="8" cy="8" r="7" fill="#277c43" />
                <path d="M5 8L7 10L11 6" stroke="white" strokeWidth="2" fill="none" />
              </svg>
            </div>
          </div>

          {/* Extended content */}
          <div className="dag-node-extended">
            {/* Divider */}
            <div className="dag-node-divider" />

            {/* Checks info */}
            <div className="dag-node-checks">
              <div className="dag-node-checks-row">
                <span className="dag-node-checks-label">Checks:</span>
                <div className="dag-node-checks-value">
                  <span className="dag-node-checks-text">1 passed</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Border overlay */}
        <div className={`dag-node-border ${selected ? 'selected' : ''}`} />
      </div>

      {/* Status badge */}
      <div className="dag-node-badge">Materialized</div>
    </div>
  );
}

const nodeTypes = {
  source: CustomNode,
  transform: CustomNode,
  output: CustomNode
};

export default function CenterPanel({ selectedNode, onNodeSelect }) {
  const [nodes, setNodes, onNodesChange] = useNodesState(
    pipelineNodes.map(node => ({
      ...node,
      selected: node.id === selectedNode
    }))
  );

  const [edges, setEdges, onEdgesChange] = useEdgesState(pipelineEdges);

  const onNodeClick = useCallback((event, node) => {
    onNodeSelect(node.id);
  }, [onNodeSelect]);

  // Update selected state when selectedNode prop changes
  React.useEffect(() => {
    setNodes(nodes =>
      nodes.map(node => ({
        ...node,
        selected: node.id === selectedNode
      }))
    );
  }, [selectedNode, setNodes]);

  return (
    <div className="center-panel">
      <div className="panel-header">
        <h2 className="panel-title">Pipeline Visualization</h2>
        <div className="legend">
          <span className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
            Sources
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
            Staging
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: '#06b6d4' }}></span>
            Aggregates
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: '#10b981' }}></span>
            Output
          </span>
        </div>
      </div>

      <div className="flow-container">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.5}
          maxZoom={1.5}
          defaultEdgeOptions={{
            type: 'smoothstep',
            animated: false
          }}
        >
          <Background color="#cbd5e0" gap={16} />
          <Controls />
          <MiniMap
            nodeColor={(node) => {
              switch(node.data.tableType) {
                case 'source': return '#3b82f6';
                case 'staging': return '#f59e0b';
                case 'aggregate': return '#06b6d4';
                case 'output': return '#10b981';
                default: return '#e8ecf0';
              }
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}
