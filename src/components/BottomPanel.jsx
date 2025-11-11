import React, { useState, useEffect } from 'react';
import { generateMockData } from '../data/mockData';
import { tableSchemas } from '../data/pipelineNodes';
import './BottomPanel.css';

export default function BottomPanel({ selectedNode }) {
  const [data, setData] = useState([]);
  const [rowCount, setRowCount] = useState(50);

  useEffect(() => {
    if (selectedNode) {
      const mockData = generateMockData(selectedNode, rowCount);
      setData(mockData);
    } else {
      setData([]);
    }
  }, [selectedNode, rowCount]);

  const schema = selectedNode ? tableSchemas[selectedNode] : null;
  const columns = schema ? schema.map(col => col.name) : [];

  return (
    <div className="bottom-panel">
      <div className="panel-header">
        <div className="header-left">
          <h2 className="panel-title">Data Preview</h2>
          {selectedNode && (
            <span className="table-badge">{selectedNode}</span>
          )}
        </div>
        {data.length > 0 && (
          <div className="header-right">
            <span className="row-count">{data.length} rows</span>
            <select
              className="row-select"
              value={rowCount}
              onChange={(e) => setRowCount(Number(e.target.value))}
            >
              <option value={10}>10 rows</option>
              <option value={50}>50 rows</option>
              <option value={100}>100 rows</option>
              <option value={500}>500 rows</option>
            </select>
          </div>
        )}
      </div>

      <div className="table-container">
        {data.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                {columns.map(column => (
                  <th key={column}>
                    <div className="column-header">
                      <span className="column-name">{column}</span>
                      {schema.find(col => col.name === column)?.primary && (
                        <span className="pk-badge">PK</span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {columns.map(column => (
                    <td key={`${rowIndex}-${column}`}>
                      {formatCellValue(row[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 48 48" className="empty-icon">
              <rect x="8" y="12" width="32" height="24" rx="2" stroke="currentColor" strokeWidth="2" fill="none" />
              <line x1="8" y1="20" x2="40" y2="20" stroke="currentColor" strokeWidth="2" />
              <line x1="16" y1="12" x2="16" y2="36" stroke="currentColor" strokeWidth="2" />
              <line x1="24" y1="12" x2="24" y2="36" stroke="currentColor" strokeWidth="2" />
              <line x1="32" y1="12" x2="32" y2="36" stroke="currentColor" strokeWidth="2" />
            </svg>
            <p className="empty-text">Select a table to preview data</p>
          </div>
        )}
      </div>
    </div>
  );
}

function formatCellValue(value) {
  if (value === null || value === undefined) {
    return <span className="null-value">NULL</span>;
  }
  if (typeof value === 'boolean') {
    return <span className={`boolean-value ${value ? 'true' : 'false'}`}>
      {value ? 'true' : 'false'}
    </span>;
  }
  if (typeof value === 'number') {
    return <span className="number-value">{value}</span>;
  }
  return value;
}
