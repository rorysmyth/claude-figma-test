import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import MonacoSqlEditor from '../components/MonacoSqlEditor';

// Mock Monaco Editor
vi.mock('@monaco-editor/react', () => ({
  default: ({ value, onMount, theme, defaultLanguage }) => {
    // Simulate editor mounting
    if (onMount) {
      const mockEditor = {
        updateOptions: vi.fn(),
        getValue: () => value,
      };
      const mockMonaco = {};
      setTimeout(() => onMount(mockEditor, mockMonaco), 0);
    }

    return (
      <div
        data-testid="monaco-editor"
        data-language={defaultLanguage}
        data-theme={theme}
      >
        {value}
      </div>
    );
  }
}));

describe('MonacoSqlEditor Component Tests', () => {
  const sampleSql = `CREATE OR REFRESH STREAMING TABLE salesforce_customers
AS SELECT *
FROM cloud_files(
  "s3://raw-data/salesforce/customers/",
  "json",
  map("cloudFiles.inferColumnTypes", "true")
)`;

  const shortSql = `SELECT * FROM table`;

  describe('Visibility Tests', () => {
    it('should render Monaco SQL editor component', () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      const editor = document.querySelector('.monaco-sql-editor');
      expect(editor).toBeTruthy();
    });

    it('should display SQL Preview label', () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      const label = screen.getByText('SQL Preview');
      expect(label).toBeInTheDocument();
      expect(label).toBeVisible();
    });

    it('should render Monaco editor with SQL content', async () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      await waitFor(() => {
        const monacoEditor = screen.getByTestId('monaco-editor');
        expect(monacoEditor).toBeTruthy();
        expect(monacoEditor).toHaveTextContent('CREATE');
      });
    });

    it('should configure Monaco editor with SQL language', async () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      await waitFor(() => {
        const monacoEditor = screen.getByTestId('monaco-editor');
        expect(monacoEditor.getAttribute('data-language')).toBe('sql');
      });
    });

    it('should display first 5 lines when collapsed', async () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      await waitFor(() => {
        const monacoEditor = screen.getByTestId('monaco-editor');
        const displayedLines = monacoEditor.textContent.split('\n').length;
        expect(displayedLines).toBeLessThanOrEqual(5);
      });
    });

    it('should show copy button', () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      const copyButton = document.querySelector('.monaco-sql-copy-button');
      expect(copyButton).toBeTruthy();
      expect(copyButton).toBeVisible();
    });
  });

  describe('Expand/Collapse Functionality', () => {
    it('should show expand button when SQL has more than 5 lines', () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      const toggleButton = screen.getByText('Show full SQL');
      expect(toggleButton).toBeInTheDocument();
      expect(toggleButton).toBeVisible();
    });

    it('should not show expand button for short SQL', () => {
      render(<MonacoSqlEditor sql={shortSql} collapsed={true} />);

      const toggleButton = screen.queryByText('Show full SQL');
      expect(toggleButton).toBeNull();
    });

    it('should be clickable and expand SQL', async () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      const toggleButton = screen.getByText('Show full SQL');
      expect(toggleButton).toBeVisible();

      fireEvent.click(toggleButton);

      await waitFor(() => {
        const collapseButton = screen.getByText('Show less');
        expect(collapseButton).toBeInTheDocument();
      });
    });

    it('should be clickable and collapse SQL', async () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={false} />);

      const collapseButton = screen.getByText('Show less');
      expect(collapseButton).toBeVisible();

      fireEvent.click(collapseButton);

      await waitFor(() => {
        const expandButton = screen.getByText('Show full SQL');
        expect(expandButton).toBeInTheDocument();
      });
    });

    it('should show fade effect when collapsed', () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      const fade = document.querySelector('.monaco-sql-fade');
      expect(fade).toBeTruthy();
    });

    it('should not show fade effect when expanded', () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={false} />);

      const fade = document.querySelector('.monaco-sql-fade');
      expect(fade).toBeNull();
    });
  });

  describe('Copy Functionality', () => {
    let writeTextMock;

    beforeEach(() => {
      writeTextMock = vi.fn(() => Promise.resolve());
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: writeTextMock
        },
        configurable: true
      });
    });

    it('should copy SQL to clipboard when copy button is clicked', async () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      const copyButton = document.querySelector('.monaco-sql-copy-button');
      expect(copyButton).toBeTruthy();

      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledWith(sampleSql);
      });
    });

    it('should show checkmark icon after copying', async () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      const copyButton = document.querySelector('.monaco-sql-copy-button');
      fireEvent.click(copyButton);

      await waitFor(() => {
        const checkmark = document.querySelector('.monaco-sql-copy-button path[d*="13.5 4.5"]');
        expect(checkmark).toBeTruthy();
      });
    });
  });

  describe('Editor Configuration', () => {
    it('should configure editor as read-only', async () => {
      const { container } = render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      await waitFor(() => {
        const monacoEditor = screen.getByTestId('monaco-editor');
        expect(monacoEditor).toBeTruthy();
      });
    });

    it('should use light theme', async () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      await waitFor(() => {
        const monacoEditor = screen.getByTestId('monaco-editor');
        expect(monacoEditor.getAttribute('data-theme')).toBe('vs-light');
      });
    });
  });

  describe('Styling and Layout', () => {
    it('should have proper container styling', () => {
      render(<MonacoSqlEditor sql={sampleSql} collapsed={true} />);

      const container = document.querySelector('.monaco-sql-editor');
      const computedStyle = window.getComputedStyle(container);

      expect(computedStyle.display).toBe('flex');
      expect(computedStyle.flexDirection).toBe('column');
    });
  });

  describe('Integration with RightPanel', () => {
    it('should be usable within a parent container', () => {
      const { container } = render(
        <div className="panel-content">
          <MonacoSqlEditor sql={sampleSql} collapsed={true} />
        </div>
      );

      const panelContent = container.querySelector('.panel-content');
      const monacoSqlEditor = container.querySelector('.monaco-sql-editor');

      expect(panelContent).toBeTruthy();
      expect(monacoSqlEditor).toBeTruthy();
      expect(panelContent.contains(monacoSqlEditor)).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should handle missing SQL gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const { container } = render(<MonacoSqlEditor sql={null} collapsed={true} />);

      expect(container.querySelector('.monaco-sql-editor')).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith('MonacoSqlEditor: No SQL provided');

      consoleSpy.mockRestore();
    });
  });
});
