import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import SqlCodeBlock from '../components/SqlCodeBlock';

describe('SqlCodeBlock Component Tests', () => {
  const sampleSql = `CREATE OR REFRESH STREAMING TABLE salesforce_customers
AS SELECT *
FROM cloud_files(
  "s3://raw-data/salesforce/customers/",
  "json",
  map("cloudFiles.inferColumnTypes", "true")
)`;

  const shortSql = `SELECT * FROM table`;

  describe('Visibility Tests', () => {
    it('should render SQL preview component', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      // Check that the component renders
      const codeBlock = document.querySelector('.sql-code-block');
      expect(codeBlock).toBeTruthy();
    });

    it('should display SQL Preview label', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const label = screen.getByText('SQL Preview');
      expect(label).toBeInTheDocument();
      expect(label).toBeVisible();
    });

    it('should display SQL code content', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      // Check that the code content is visible
      const codeContent = document.querySelector('.sql-code-content');
      expect(codeContent).toBeTruthy();

      // Check that it has minimum height for visibility
      const computedStyle = window.getComputedStyle(codeContent);
      const minHeight = parseInt(computedStyle.minHeight);
      expect(minHeight).toBeGreaterThan(0);
    });

    it('should display first 5 lines when collapsed', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const code = document.querySelector('.sql-code');
      expect(code).toBeTruthy();

      // Check that content exists and is visible
      const codeHTML = code.innerHTML;
      expect(codeHTML).toBeTruthy();
      expect(codeHTML.length).toBeGreaterThan(0);

      // Should contain first line (checking HTML content since it's syntax highlighted)
      expect(codeHTML).toContain('CREATE');
      expect(codeHTML).toContain('STREAMING');
      expect(codeHTML).toContain('TABLE');
    });

    it('should have syntax highlighted keywords', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      // Check for syntax highlighting in HTML
      const code = document.querySelector('.sql-code');
      expect(code.innerHTML).toContain('sql-keyword');
    });

    it('should show copy button', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const copyButton = document.querySelector('.sql-copy-button');
      expect(copyButton).toBeTruthy();
      expect(copyButton).toBeVisible();
    });
  });

  describe('Expand/Collapse Functionality', () => {
    it('should show expand button when SQL has more than 5 lines', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const toggleButton = screen.getByText('Show full SQL');
      expect(toggleButton).toBeInTheDocument();
      expect(toggleButton).toBeVisible();
    });

    it('should not show expand button for short SQL', () => {
      render(<SqlCodeBlock sql={shortSql} collapsed={true} />);

      const toggleButton = screen.queryByText('Show full SQL');
      expect(toggleButton).toBeNull();
    });

    it('should be clickable and expand SQL', async () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const toggleButton = screen.getByText('Show full SQL');
      expect(toggleButton).toBeVisible();

      // Click the expand button
      fireEvent.click(toggleButton);

      await waitFor(() => {
        // Button text should change
        const collapseButton = screen.getByText('Show less');
        expect(collapseButton).toBeInTheDocument();
      });
    });

    it('should be clickable and collapse SQL', async () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={false} />);

      const collapseButton = screen.getByText('Show less');
      expect(collapseButton).toBeVisible();

      // Click the collapse button
      fireEvent.click(collapseButton);

      await waitFor(() => {
        // Button text should change back
        const expandButton = screen.getByText('Show full SQL');
        expect(expandButton).toBeInTheDocument();
      });
    });

    it('should show fade effect when collapsed', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const fade = document.querySelector('.sql-code-fade');
      expect(fade).toBeTruthy();
    });

    it('should not show fade effect when expanded', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={false} />);

      const fade = document.querySelector('.sql-code-fade');
      expect(fade).toBeNull();
    });
  });

  describe('Copy Functionality', () => {
    let writeTextMock;

    beforeEach(() => {
      // Mock clipboard API
      writeTextMock = vi.fn(() => Promise.resolve());
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: writeTextMock
        },
        configurable: true
      });
    });

    it('should copy SQL to clipboard when copy button is clicked', async () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const copyButton = document.querySelector('.sql-copy-button');
      expect(copyButton).toBeTruthy();

      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledWith(sampleSql);
      });
    });

    it('should show checkmark icon after copying', async () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const copyButton = document.querySelector('.sql-copy-button');
      fireEvent.click(copyButton);

      await waitFor(() => {
        // Check for checkmark SVG path
        const checkmark = document.querySelector('.sql-copy-button path[d*="13.5 4.5"]');
        expect(checkmark).toBeTruthy();
      });
    });
  });

  describe('Styling and Layout', () => {
    it('should have proper container styling', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const container = document.querySelector('.sql-code-block');
      const computedStyle = window.getComputedStyle(container);

      expect(computedStyle.display).toBe('flex');
      expect(computedStyle.flexDirection).toBe('column');
    });

    it('should have monospace font for code', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const pre = document.querySelector('.sql-code-pre');
      const computedStyle = window.getComputedStyle(pre);

      // Should have monospace font family
      expect(computedStyle.fontFamily).toContain('Mono');
    });

    it('should have proper line height for readability', () => {
      render(<SqlCodeBlock sql={sampleSql} collapsed={true} />);

      const pre = document.querySelector('.sql-code-pre');
      const computedStyle = window.getComputedStyle(pre);

      const lineHeight = parseFloat(computedStyle.lineHeight);
      expect(lineHeight).toBeGreaterThan(1);
    });
  });

  describe('Integration with RightPanel', () => {
    it('should be usable within a parent container', () => {
      const { container } = render(
        <div className="panel-content">
          <SqlCodeBlock sql={sampleSql} collapsed={true} />
        </div>
      );

      const panelContent = container.querySelector('.panel-content');
      const sqlCodeBlock = container.querySelector('.sql-code-block');

      expect(panelContent).toBeTruthy();
      expect(sqlCodeBlock).toBeTruthy();
      expect(panelContent.contains(sqlCodeBlock)).toBe(true);
    });
  });
});
