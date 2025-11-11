import React from 'react';
import { pipelineNodes } from '../data/pipelineNodes';
import MonacoSqlEditor from './MonacoSqlEditor';
import NodeConfigurationForm from './NodeConfigurationForm';
import './RightPanel.css';

export default function RightPanel({ selectedNode }) {
  const nodeData = selectedNode
    ? pipelineNodes.find(node => node.id === selectedNode)?.data
    : null;

  // Debug logging
  if (nodeData) {
    console.log('RightPanel - nodeData:', nodeData);
    console.log('RightPanel - SQL exists:', !!nodeData.sql);
    console.log('RightPanel - SQL length:', nodeData.sql?.length);
  }

  return (
    <div className="right-panel">
      <div className="panel-header">
        <h2 className="panel-title">{nodeData ? nodeData.label : 'Node Details'}</h2>
      </div>

      <div className="panel-content">
        {nodeData ? (
          <>
            <MonacoSqlEditor sql={nodeData.sql} collapsed={true} />
            <div className="panel-divider"></div>
            <NodeConfigurationForm
              config={nodeData.config}
              tableType={nodeData.tableType}
            />
          </>
        ) : (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 48 48" className="empty-icon">
              <rect x="8" y="12" width="32" height="24" rx="2" stroke="currentColor" strokeWidth="2" fill="none" />
              <line x1="8" y1="20" x2="40" y2="20" stroke="currentColor" strokeWidth="2" />
              <line x1="14" y1="26" x2="24" y2="26" stroke="currentColor" strokeWidth="2" />
              <line x1="14" y1="30" x2="28" y2="30" stroke="currentColor" strokeWidth="2" />
            </svg>
            <p className="empty-text">Select a node to view details</p>
          </div>
        )}
      </div>
    </div>
  );
}
