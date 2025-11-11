import React from 'react';
import './NodeConfigurationForm.css';

export default function NodeConfigurationForm({ config, tableType }) {
  if (!config) return null;

  const renderSourceConfig = () => (
    <div className="form-section">
      <div className="form-section-header">
        <h3 className="form-section-title">Source Configuration</h3>
      </div>
      <div className="form-fields">
        <div className="form-field">
          <label className="form-label">Source Type</label>
          <select className="form-select" value={config.sourceType} disabled>
            <option>Cloud Files</option>
            <option>Delta Table</option>
            <option>Kafka Stream</option>
          </select>
        </div>
        <div className="form-field">
          <label className="form-label">Path</label>
          <input
            type="text"
            className="form-input form-input-code"
            value={config.path}
            readOnly
          />
        </div>
        <div className="form-field">
          <label className="form-label">Format</label>
          <select className="form-select" value={config.format} disabled>
            <option>JSON</option>
            <option>CSV</option>
            <option>Parquet</option>
            <option>Avro</option>
          </select>
        </div>
        <div className="form-field">
          <label className="form-label">Infer Schema</label>
          <div className="form-toggle-group">
            <label className="form-radio">
              <input
                type="radio"
                name="inferSchema"
                checked={config.inferSchema === true}
                readOnly
              />
              <span className="form-radio-label">Yes</span>
            </label>
            <label className="form-radio">
              <input
                type="radio"
                name="inferSchema"
                checked={config.inferSchema === false}
                readOnly
              />
              <span className="form-radio-label">No</span>
            </label>
          </div>
        </div>
        <div className="form-field">
          <label className="form-label">Table Type</label>
          <select className="form-select" value={config.tableType} disabled>
            <option>Streaming Table</option>
            <option>Live Table</option>
            <option>Materialized View</option>
          </select>
        </div>
      </div>
    </div>
  );

  const renderTransformConfig = () => (
    <>
      {/* Source Table */}
      <div className="form-section">
        <div className="form-section-header">
          <h3 className="form-section-title">Source</h3>
        </div>
        <div className="form-fields">
          <div className="form-field">
            <label className="form-label">Source Table</label>
            <input
              type="text"
              className="form-input form-input-code"
              value={config.sourceTable}
              readOnly
            />
          </div>
          {config.tableType && (
            <div className="form-field">
              <label className="form-label">Table Type</label>
              <select className="form-select" value={config.tableType} disabled>
                <option>Streaming Table</option>
                <option>Live Table</option>
                <option>Materialized View</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Joins */}
      {config.joinTables && config.joinTables.length > 0 && (
        <div className="form-section">
          <div className="form-section-header">
            <h3 className="form-section-title">Joins</h3>
          </div>
          <div className="form-fields">
            {config.joinTables.map((table, index) => (
              <div key={index} className="form-join-group">
                <div className="form-field">
                  <label className="form-label">Join Type</label>
                  <select className="form-select" value={config.joinType} disabled>
                    <option>LEFT JOIN</option>
                    <option>INNER JOIN</option>
                    <option>RIGHT JOIN</option>
                    <option>FULL OUTER JOIN</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Table</label>
                  <input
                    type="text"
                    className="form-input form-input-code"
                    value={table}
                    readOnly
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Condition</label>
                  <input
                    type="text"
                    className="form-input form-input-code"
                    value={config.joinCondition}
                    readOnly
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      {config.filters && config.filters.length > 0 && (
        <div className="form-section">
          <div className="form-section-header">
            <h3 className="form-section-title">Filters</h3>
            <button className="form-button-add" disabled>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Add Filter
            </button>
          </div>
          <div className="form-fields">
            {config.filters.map((filter, index) => (
              <div key={index} className="form-filter-row">
                <div className="form-field form-field-sm">
                  <input
                    type="text"
                    className="form-input form-input-code"
                    value={filter.column}
                    readOnly
                    placeholder="Column"
                  />
                </div>
                <div className="form-field form-field-xs">
                  <select className="form-select" value={filter.operator} disabled>
                    <option>=</option>
                    <option>!=</option>
                    <option>&gt;</option>
                    <option>&lt;</option>
                    <option>&gt;=</option>
                    <option>&lt;=</option>
                    <option>IN</option>
                    <option>LIKE</option>
                  </select>
                </div>
                <div className="form-field form-field-sm">
                  <input
                    type="text"
                    className="form-input"
                    value={filter.value}
                    readOnly
                    placeholder="Value"
                  />
                </div>
                <button className="form-button-icon" disabled>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Group By */}
      {config.groupBy && config.groupBy.length > 0 && (
        <div className="form-section">
          <div className="form-section-header">
            <h3 className="form-section-title">Group By</h3>
          </div>
          <div className="form-fields">
            <div className="form-field">
              <label className="form-label">Columns</label>
              <div className="form-tag-input">
                {config.groupBy.map((col, index) => (
                  <span key={index} className="form-tag">
                    {col}
                    <button className="form-tag-remove" disabled>
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M8 2L2 8M2 2L8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  className="form-tag-input-field"
                  placeholder="Add column..."
                  readOnly
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Aggregations */}
      {config.aggregations && config.aggregations.length > 0 && (
        <div className="form-section">
          <div className="form-section-header">
            <h3 className="form-section-title">Aggregations</h3>
            <button className="form-button-add" disabled>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Add Aggregation
            </button>
          </div>
          <div className="form-fields">
            {config.aggregations.map((agg, index) => (
              <div key={index} className="form-agg-row">
                <div className="form-field form-field-xs">
                  <select className="form-select" value={agg.function} disabled>
                    <option>COUNT</option>
                    <option>COUNT DISTINCT</option>
                    <option>SUM</option>
                    <option>AVG</option>
                    <option>MIN</option>
                    <option>MAX</option>
                  </select>
                </div>
                <div className="form-agg-arrow">→</div>
                <div className="form-field form-field-md">
                  <input
                    type="text"
                    className="form-input form-input-code"
                    value={agg.column}
                    readOnly
                    placeholder="Column"
                  />
                </div>
                <div className="form-agg-as">as</div>
                <div className="form-field form-field-md">
                  <input
                    type="text"
                    className="form-input"
                    value={agg.alias}
                    readOnly
                    placeholder="Alias"
                  />
                </div>
                <button className="form-button-icon" disabled>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Computed Columns */}
      {config.computedColumns && config.computedColumns.length > 0 && (
        <div className="form-section">
          <div className="form-section-header">
            <h3 className="form-section-title">Computed Columns</h3>
            <button className="form-button-add" disabled>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Add Column
            </button>
          </div>
          <div className="form-fields">
            {config.computedColumns.map((col, index) => (
              <div key={index} className="form-computed-column">
                <div className="form-field">
                  <label className="form-label">Column Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={col.name}
                    readOnly
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Expression Type</label>
                  <select className="form-select" value={col.type || 'Expression'} disabled>
                    <option>Expression</option>
                    <option>CASE</option>
                    <option>Function</option>
                  </select>
                </div>
                {col.type === 'CASE' ? (
                  <div className="form-case-builder">
                    {col.conditions.map((condition, idx) => (
                      <div key={idx} className="form-case-row">
                        <div className="form-case-when">WHEN</div>
                        <input
                          type="text"
                          className="form-input form-input-code form-input-sm"
                          value={condition.when}
                          readOnly
                          placeholder="Condition"
                        />
                        <div className="form-case-then">THEN</div>
                        <input
                          type="text"
                          className="form-input form-input-sm"
                          value={condition.then}
                          readOnly
                          placeholder="Value"
                        />
                      </div>
                    ))}
                    <div className="form-case-row">
                      <div className="form-case-else">ELSE</div>
                      <input
                        type="text"
                        className="form-input form-input-sm"
                        value={col.else}
                        readOnly
                        placeholder="Default value"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="form-field">
                    <label className="form-label">Expression</label>
                    <input
                      type="text"
                      className="form-input form-input-code"
                      value={col.expression}
                      readOnly
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="node-configuration-form">
      <div className="form-header">
        <h2 className="form-title">Configuration</h2>
      </div>
      <div className="form-content">
        {tableType === 'source' ? renderSourceConfig() : renderTransformConfig()}
      </div>
    </div>
  );
}
