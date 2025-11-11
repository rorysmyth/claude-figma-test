import React, { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';
import './MonacoSqlEditor.css';

export default function MonacoSqlEditor({ sql, collapsed = false }) {
  const [isCollapsed, setIsCollapsed] = useState(collapsed);
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState('vs-light');
  const editorRef = useRef(null);

  // Detect theme changes
  React.useEffect(() => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    setTheme(isDark ? 'vs-dark' : 'vs-light');

    // Listen for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'data-theme') {
          const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
          setTheme(isDark ? 'vs-dark' : 'vs-light');
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    return () => observer.disconnect();
  }, []);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;

    // Configure Monaco for read-only SQL viewing
    editor.updateOptions({
      readOnly: true,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      lineNumbers: 'on',
      renderLineHighlight: 'none',
      overviewRulerBorder: false,
      hideCursorInOverviewRuler: true,
      overviewRulerLanes: 0,
      fontSize: 12, // --font-hint-size
      fontFamily: "'SF Mono', 'Monaco', 'Consolas', monospace", // --font-family-mono
      lineHeight: 20, // --font-paragraph-line-height
      padding: { top: 12, bottom: 12 },
      scrollbar: {
        verticalScrollbarSize: 8,
        horizontalScrollbarSize: 8,
      },
    });
  };

  // Debug: Check if sql is present
  if (!sql) {
    console.error('MonacoSqlEditor: No SQL provided');
    return null;
  }

  const lines = sql.split('\n');
  const previewLineCount = 5;
  const displaySql = isCollapsed ? lines.slice(0, previewLineCount).join('\n') : sql;

  // Calculate height based on collapsed state
  const lineCount = displaySql.split('\n').length;
  const editorHeight = isCollapsed
    ? Math.min(lineCount * 20 + 24, 140) // ~5 lines with padding
    : Math.min(lineCount * 20 + 24, 400); // Max 400px

  return (
    <div className="monaco-sql-editor">
      <div className="monaco-sql-header">
        <span className="monaco-sql-label">SQL Preview</span>
        <button
          className="monaco-sql-copy-button"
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
      <div className="monaco-sql-content" style={{ position: 'relative' }}>
        <div style={{ height: `${editorHeight}px` }}>
          <Editor
            height="100%"
            defaultLanguage="sql"
            value={displaySql}
            theme={theme}
            onMount={handleEditorDidMount}
            options={{
              readOnly: true,
              domReadOnly: true,
            }}
          />
        </div>
        {isCollapsed && lines.length > previewLineCount && (
          <div className="monaco-sql-fade"></div>
        )}
      </div>
      {lines.length > previewLineCount && (
        <button
          className="monaco-sql-toggle-button"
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
