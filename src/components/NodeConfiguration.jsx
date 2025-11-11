import React from 'react';
import './NodeConfiguration.css';

export default function NodeConfiguration({ config, tableType }) {
  if (!config) return null;

  const renderSourceConfig = () => (
    <div className="config-section">
      <div className="config-section-header">
        <h3 className="config-section-title">Source Configuration</h3>
      </div>
      <div className="config-fields">
        <div className="config-field">
          <label className="config-label">Source Type</label>
          <div className="config-value">{config.sourceType}</div>
        </div>
        <div className="config-field">
          <label className="config-label">Path</label>
          <div className="config-value config-value-code">{config.path}</div>
        </div>
        <div className="config-field">
          <label className="config-label">Format</label>
          <div className="config-value">{config.format}</div>
        </div>
        <div className="config-field">
          <label className="config-label">Infer Schema</label>
          <div className="config-value">{config.inferSchema ? 'Yes' : 'No'}</div>
        </div>
        <div className="config-field">
          <label className="config-label">Table Type</label>
          <div className="config-value">{config.tableType}</div>
        </div>
      </div>
    </div>
  );

  const renderTransformConfig = () => (
    <>
      {/* Source Table */}
      <div className="config-section">
        <div className="config-section-header">
          <h3 className="config-section-title">Source</h3>
        </div>
        <div className="config-fields">
          <div className="config-field">
            <label className="config-label">Source Table</label>
            <div className="config-value config-value-code">{config.sourceTable}</div>
          </div>
          {config.tableType && (
            <div className="config-field">
              <label className="config-label">Table Type</label>
              <div className="config-value">{config.tableType}</div>
            </div>
          )}
        </div>
      </div>

      {/* Joins */}
      {config.joinTables && config.joinTables.length > 0 && (
        <div className="config-section">
          <div className="config-section-header">
            <h3 className="config-section-title">Joins</h3>
          </div>
          <div className="config-fields">
            {config.joinTables.map((table, index) => (
              <div key={index} className="config-join">
                <div className="config-field">
                  <label className="config-label">Join Type</label>
                  <div className="config-value">{config.joinType}</div>
                </div>
                <div className="config-field">
                  <label className="config-label">Table</label>
                  <div className="config-value config-value-code">{table}</div>
                </div>
                <div className="config-field">
                  <label className="config-label">Condition</label>
                  <div className="config-value config-value-code">{config.joinCondition}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      {config.filters && config.filters.length > 0 && (
        <div className="config-section">
          <div className="config-section-header">
            <h3 className="config-section-title">Filters</h3>
          </div>
          <div className="config-fields">
            {config.filters.map((filter, index) => (
              <div key={index} className="config-filter">
                <div className="config-filter-row">
                  <span className="config-value config-value-code">{filter.column}</span>
                  <span className="config-operator">{filter.operator}</span>
                  <span className="config-value">{filter.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Group By */}
      {config.groupBy && config.groupBy.length > 0 && (
        <div className="config-section">
          <div className="config-section-header">
            <h3 className="config-section-title">Group By</h3>
          </div>
          <div className="config-fields">
            <div className="config-field">
              <div className="config-tags">
                {config.groupBy.map((col, index) => (
                  <span key={index} className="config-tag">{col}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Aggregations */}
      {config.aggregations && config.aggregations.length > 0 && (
        <div className="config-section">
          <div className="config-section-header">
            <h3 className="config-section-title">Aggregations</h3>
          </div>
          <div className="config-fields">
            {config.aggregations.map((agg, index) => (
              <div key={index} className="config-aggregation">
                <div className="config-agg-function">{agg.function}</div>
                <div className="config-agg-arrow">→</div>
                <div className="config-agg-details">
                  <span className="config-value-code">{agg.column}</span>
                  {agg.alias && (
                    <>
                      <span className="config-agg-as">as</span>
                      <span className="config-agg-alias">{agg.alias}</span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Computed Columns */}
      {config.computedColumns && config.computedColumns.length > 0 && (
        <div className="config-section">
          <div className="config-section-header">
            <h3 className="config-section-title">Computed Columns</h3>
          </div>
          <div className="config-fields">
            {config.computedColumns.map((col, index) => (
              <div key={index} className="config-computed">
                <div className="config-field">
                  <label className="config-label">{col.name}</label>
                  {col.type === 'CASE' ? (
                    <div className="config-case">
                      {col.conditions.map((condition, idx) => (
                        <div key={idx} className="config-case-when">
                          <span className="config-case-keyword">WHEN</span>
                          <span className="config-value-code">{condition.when}</span>
                          <span className="config-case-keyword">THEN</span>
                          <span className="config-value">{condition.then}</span>
                        </div>
                      ))}
                      <div className="config-case-else">
                        <span className="config-case-keyword">ELSE</span>
                        <span className="config-value">{col.else}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="config-value config-value-code">{col.expression}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="node-configuration">
      <div className="config-header">
        <h2 className="config-title">Configuration</h2>
      </div>
      <div className="config-content">
        {tableType === 'source' ? renderSourceConfig() : renderTransformConfig()}
      </div>
    </div>
  );
}
