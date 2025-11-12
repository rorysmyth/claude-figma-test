import React, { useState } from 'react';
import ResizableLayout from './components/ResizableLayout';
import LeftPanel from './components/LeftPanel';
import CenterPanel from './components/CenterPanel';
import RightPanel from './components/RightPanel';
import BottomPanel from './components/BottomPanel';
import ThemeToggle from './components/ThemeToggle';
import './App.css';

export default function App() {
  const [selectedNode, setSelectedNode] = useState(null);

  const handleNodeSelect = (nodeId) => {
    setSelectedNode(nodeId);
  };

  return (
    <div className="app">
      <div className="app-header">
        <div className="header-left">
          <h1 className="app-title">ETL Project</h1>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb">salesforce_pipeline</span>
        </div>
        <div className="header-right">
          <ThemeToggle />
          <button className="header-button secondary">Export</button>
          <button className="header-button primary">Run All</button>
        </div>
      </div>

      <ResizableLayout>
        <LeftPanel
          selectedNode={selectedNode}
          onNodeSelect={handleNodeSelect}
        />
        <CenterPanel
          selectedNode={selectedNode}
          onNodeSelect={handleNodeSelect}
        />
        <RightPanel
          selectedNode={selectedNode}
        />
        <BottomPanel
          selectedNode={selectedNode}
        />
      </ResizableLayout>
    </div>
  );
}
