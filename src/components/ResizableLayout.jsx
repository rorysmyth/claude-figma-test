import React from 'react';
import {
  Panel,
  PanelGroup,
  PanelResizeHandle
} from 'react-resizable-panels';
import './ResizableLayout.css';

export default function ResizableLayout({ children }) {
  const [leftPanel, centerPanel, rightPanel, bottomPanel] = React.Children.toArray(children);

  return (
    <div className="resizable-layout">
      <PanelGroup direction="horizontal">
        {/* Left Panel - Schema Browser */}
        <Panel defaultSize={18} minSize={15} maxSize={30}>
          {leftPanel}
        </Panel>

        <PanelResizeHandle className="resize-handle resize-handle-vertical" />

        {/* Center + Right + Bottom Panels */}
        <Panel defaultSize={82}>
          <PanelGroup direction="vertical">
            {/* Top row: Center (DAG) + Right (SQL) */}
            <Panel defaultSize={60} minSize={30}>
              <PanelGroup direction="horizontal">
                {/* Center Panel - DAG */}
                <Panel defaultSize={60} minSize={40}>
                  {centerPanel}
                </Panel>

                <PanelResizeHandle className="resize-handle resize-handle-vertical" />

                {/* Right Panel - SQL Code */}
                <Panel defaultSize={40} minSize={25}>
                  {rightPanel}
                </Panel>
              </PanelGroup>
            </Panel>

            <PanelResizeHandle className="resize-handle resize-handle-horizontal" />

            {/* Bottom Panel - Data Preview */}
            <Panel defaultSize={40} minSize={20}>
              {bottomPanel}
            </Panel>
          </PanelGroup>
        </Panel>
      </PanelGroup>
    </div>
  );
}
