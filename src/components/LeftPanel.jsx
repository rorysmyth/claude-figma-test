import React, { useState } from 'react';
import { tableSchemas } from '../data/pipelineNodes';
import './LeftPanel.css';

export default function LeftPanel({ selectedNode, onNodeSelect }) {
  const [expandedTables, setExpandedTables] = useState({});
  const [hoveredTable, setHoveredTable] = useState(null);

  // Group tables by category
  const sourcesTables = ['salesforce_customers', 'salesforce_purchases', 'google_clickstream'];
  const stagingTables = ['stage_salesforce', 'stage_google'];
  const aggregateTables = ['agg_users', 'agg_orders'];
  const outputTables = ['daily_sales_report'];

  const toggleExpand = (tableName) => {
    setExpandedTables(prev => ({
      ...prev,
      [tableName]: !prev[tableName]
    }));
  };

  const renderTableGroup = (title, tables) => (
    <div className="table-group">
      <div className="group-header">{title}</div>
      {tables.map(tableName => (
        <div key={tableName} className="table-item-container">
          <div
            className={`table-item ${selectedNode === tableName ? 'selected' : ''} ${hoveredTable === tableName ? 'hovered' : ''}`}
            onClick={() => onNodeSelect(tableName)}
            onMouseEnter={() => setHoveredTable(tableName)}
            onMouseLeave={() => setHoveredTable(null)}
          >
            <button
              className="expand-button"
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(tableName);
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                className={`chevron ${expandedTables[tableName] ? 'expanded' : ''}`}
              >
                <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
            </button>
            <svg width="16" height="16" viewBox="0 0 16 16" className="table-icon">
              <rect x="2" y="3" width="12" height="10" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span className="table-name">{tableName}</span>
          </div>

          {expandedTables[tableName] && (
            <div className="columns-list">
              {tableSchemas[tableName]?.map(column => (
                <div key={column.name} className="column-item">
                  <svg width="12" height="12" viewBox="0 0 12 12" className="column-icon">
                    <circle cx="6" cy="6" r="2" fill="currentColor" />
                  </svg>
                  <span className="column-name">{column.name}</span>
                  <span className="column-type">{column.type}</span>
                  {column.primary && <span className="primary-badge">PK</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="left-panel">
      <div className="panel-header">
        <h2 className="panel-title">Schema Browser</h2>
      </div>

      <div className="panel-content">
        {renderTableGroup('Sources', sourcesTables)}
        {renderTableGroup('Staging', stagingTables)}
        {renderTableGroup('Aggregates', aggregateTables)}
        {renderTableGroup('Output', outputTables)}
      </div>
    </div>
  );
}
