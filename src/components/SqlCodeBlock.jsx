import React, { useState } from 'react';
import './SqlCodeBlock.css';

export default function SqlCodeBlock({ sql, collapsed = false }) {
  const [isCollapsed, setIsCollapsed] = useState(collapsed);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Debug: Check if sql is present
  if (!sql) {
    console.error('SqlCodeBlock: No SQL provided');
    return null;
  }

  const highlightSql = (code) => {
    const keywords = /\b(CREATE|OR|REFRESH|STREAMING|TABLE|LIVE|AS|SELECT|FROM|WHERE|GROUP BY|LEFT JOIN|INNER JOIN|ON|AND|OR|IN|DISTINCT|COUNT|SUM|AVG|MAX|MIN|CASE|WHEN|THEN|ELSE|END|STREAM|INTERVAL|CURRENT_DATE|DATE|CONCAT|MAP)\b/gi;
    const strings = /('[^']*'|"[^"]*")/g;
    const numbers = /\b\d+\b/g;
    const comments = /(--[^\n]*)/g;

    return code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(keywords, '<span class="sql-keyword">$1</span>')
      .replace(strings, '<span class="sql-string">$1</span>')
      .replace(numbers, '<span class="sql-number">$1</span>')
      .replace(comments, '<span class="sql-comment">$1</span>');
  };

  const lines = sql.split('\n');
  const previewLineCount = 5;
  const displayLines = isCollapsed ? lines.slice(0, previewLineCount) : lines;
  const displaySql = displayLines.join('\n');

  return (
    <div className="sql-code-block">
      <div className="sql-code-header">
        <span className="sql-code-label">SQL Preview</span>
        <button
          className="sql-copy-button"
          onClick={handleCopy}
          title="Copy SQL"
        >
          {copied ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M13.5 4.5L6 12L2.5 8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="5" y="5" width="9" height="9" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none"/>
              <path d="M3 11V3C3 2.44772 3.44772 2 4 2H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          )}
        </button>
      </div>
      <div className="sql-code-content">
        <pre className="sql-code-pre">
          <code
            className="sql-code"
            dangerouslySetInnerHTML={{ __html: highlightSql(displaySql) }}
          />
        </pre>
        {isCollapsed && lines.length > previewLineCount && (
          <div className="sql-code-fade"></div>
        )}
      </div>
      {lines.length > previewLineCount && (
        <button
          className="sql-toggle-button"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? (
            <>
              Show full SQL
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </>
          ) : (
            <>
              Show less
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M9 7.5L6 4.5L3 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </>
          )}
        </button>
      )}
    </div>
  );
}
