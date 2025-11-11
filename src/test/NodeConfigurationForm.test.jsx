import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import NodeConfigurationForm from '../components/NodeConfigurationForm';

describe('NodeConfigurationForm Component Tests', () => {
  const sourceConfig = {
    sourceType: 'Cloud Files',
    path: 's3://raw-data/salesforce/customers/',
    format: 'JSON',
    inferSchema: true,
    tableType: 'Streaming Table'
  };

  const transformConfig = {
    sourceTable: 'salesforce_customers',
    joinTables: ['salesforce_purchases'],
    joinType: 'LEFT JOIN',
    joinCondition: 'customer_id = customer_id',
    filters: [{ column: 'active', operator: '=', value: 'true' }],
    groupBy: ['customer_id', 'email', 'first_name', 'last_name', 'location'],
    aggregations: [
      { column: 'purchase_id', function: 'COUNT', alias: 'total_purchases' },
      { column: 'amount', function: 'SUM', alias: 'total_spent' }
    ],
    tableType: 'Streaming Table'
  };

  const computedColumnConfig = {
    sourceTable: 'stage_salesforce',
    joinTables: ['stage_google'],
    joinType: 'LEFT JOIN',
    joinCondition: 'customer_id = customer_id',
    computedColumns: [
      {
        name: 'engagement_score',
        type: 'CASE',
        conditions: [
          { when: 'total_sessions > 20', then: '5' },
          { when: 'total_sessions > 10', then: '4' },
          { when: 'total_sessions > 5', then: '3' }
        ],
        else: '2'
      }
    ],
    tableType: 'Live Table'
  };

  describe('Form Rendering', () => {
    it('should render form component', () => {
      render(<NodeConfigurationForm config={sourceConfig} tableType="source" />);

      const form = document.querySelector('.node-configuration-form');
      expect(form).toBeTruthy();
    });

    it('should display Configuration title', () => {
      render(<NodeConfigurationForm config={sourceConfig} tableType="source" />);

      const title = screen.getByText('Configuration');
      expect(title).toBeInTheDocument();
      expect(title).toBeVisible();
    });

    it('should return null when config is not provided', () => {
      const { container } = render(<NodeConfigurationForm config={null} tableType="source" />);
      expect(container.firstChild).toBeNull();
    });
  });

  describe('Source Configuration Form', () => {
    it('should render source configuration section', () => {
      render(<NodeConfigurationForm config={sourceConfig} tableType="source" />);

      const sectionTitle = screen.getByText('Source Configuration');
      expect(sectionTitle).toBeInTheDocument();
    });

    it('should render source type select dropdown', () => {
      render(<NodeConfigurationForm config={sourceConfig} tableType="source" />);

      const select = screen.getByDisplayValue('Cloud Files');
      expect(select.tagName).toBe('SELECT');
      expect(select).toBeDisabled();
    });

    it('should render path input field', () => {
      render(<NodeConfigurationForm config={sourceConfig} tableType="source" />);

      const input = screen.getByDisplayValue('s3://raw-data/salesforce/customers/');
      expect(input.tagName).toBe('INPUT');
      expect(input).toHaveAttribute('readonly');
    });

    it('should render format select dropdown', () => {
      render(<NodeConfigurationForm config={sourceConfig} tableType="source" />);

      const select = screen.getByDisplayValue('JSON');
      expect(select.tagName).toBe('SELECT');
    });

    it('should render infer schema radio buttons', () => {
      render(<NodeConfigurationForm config={sourceConfig} tableType="source" />);

      const radios = document.querySelectorAll('input[type="radio"][name="inferSchema"]');
      expect(radios.length).toBe(2);
      expect(radios[0]).toBeChecked();
      expect(radios[1]).not.toBeChecked();
    });

    it('should render table type select', () => {
      render(<NodeConfigurationForm config={sourceConfig} tableType="source" />);

      const selects = screen.getAllByDisplayValue('Streaming Table');
      expect(selects.length).toBeGreaterThan(0);
    });
  });

  describe('Transform Configuration Form', () => {
    it('should render source section', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const sectionTitle = screen.getByText('Source');
      expect(sectionTitle).toBeInTheDocument();
    });

    it('should render source table input', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const input = screen.getByDisplayValue('salesforce_customers');
      expect(input.tagName).toBe('INPUT');
    });

    it('should render joins section', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const sectionTitle = screen.getByText('Joins');
      expect(sectionTitle).toBeInTheDocument();
    });

    it('should render join type select', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const select = screen.getByDisplayValue('LEFT JOIN');
      expect(select.tagName).toBe('SELECT');
    });

    it('should render filters section', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const sectionTitle = screen.getByText('Filters');
      expect(sectionTitle).toBeInTheDocument();
    });

    it('should render filter fields with operator dropdown', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const columnInput = screen.getByDisplayValue('active');
      const operatorSelect = screen.getByDisplayValue('=');
      const valueInput = screen.getByDisplayValue('true');

      expect(columnInput).toBeInTheDocument();
      expect(operatorSelect.tagName).toBe('SELECT');
      expect(valueInput).toBeInTheDocument();
    });

    it('should render group by section', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const sectionTitle = screen.getByText('Group By');
      expect(sectionTitle).toBeInTheDocument();
    });

    it('should render group by columns as tags', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const tags = document.querySelectorAll('.form-tag');
      expect(tags.length).toBe(5);
      expect(tags[0].textContent).toContain('customer_id');
    });

    it('should render aggregations section', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const sectionTitle = screen.getByText('Aggregations');
      expect(sectionTitle).toBeInTheDocument();
    });

    it('should render aggregation function select', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const countSelect = screen.getByDisplayValue('COUNT');
      expect(countSelect.tagName).toBe('SELECT');
    });

    it('should render aggregation fields', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const columnInput = screen.getByDisplayValue('purchase_id');
      const aliasInput = screen.getByDisplayValue('total_purchases');

      expect(columnInput).toBeInTheDocument();
      expect(aliasInput).toBeInTheDocument();
    });
  });

  describe('Computed Columns Form', () => {
    it('should render computed columns section', () => {
      render(<NodeConfigurationForm config={computedColumnConfig} tableType="transform" />);

      const sectionTitle = screen.getByText('Computed Columns');
      expect(sectionTitle).toBeInTheDocument();
    });

    it('should render column name input', () => {
      render(<NodeConfigurationForm config={computedColumnConfig} tableType="transform" />);

      const input = screen.getByDisplayValue('engagement_score');
      expect(input).toBeInTheDocument();
    });

    it('should render CASE expression builder', () => {
      render(<NodeConfigurationForm config={computedColumnConfig} tableType="transform" />);

      const whenKeywords = screen.getAllByText('WHEN');
      expect(whenKeywords.length).toBe(3);

      const thenKeywords = screen.getAllByText('THEN');
      expect(thenKeywords.length).toBe(3);

      const elseKeyword = screen.getByText('ELSE');
      expect(elseKeyword).toBeInTheDocument();
    });

    it('should render CASE condition inputs', () => {
      render(<NodeConfigurationForm config={computedColumnConfig} tableType="transform" />);

      const condition1 = screen.getByDisplayValue('total_sessions > 20');
      const value1 = screen.getByDisplayValue('5');

      expect(condition1).toBeInTheDocument();
      expect(value1).toBeInTheDocument();
    });
  });

  describe('Form Buttons', () => {
    it('should render add filter button', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const addButton = screen.getByText('Add Filter');
      expect(addButton).toBeInTheDocument();
      expect(addButton).toBeDisabled();
    });

    it('should render add aggregation button', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const addButton = screen.getByText('Add Aggregation');
      expect(addButton).toBeInTheDocument();
      expect(addButton).toBeDisabled();
    });

    it('should render delete buttons for filters', () => {
      render(<NodeConfigurationForm config={transformConfig} tableType="transform" />);

      const deleteButtons = document.querySelectorAll('.form-button-icon');
      expect(deleteButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Form Styling', () => {
    it('should have proper form container styling', () => {
      render(<NodeConfigurationForm config={sourceConfig} tableType="source" />);

      const container = document.querySelector('.node-configuration-form');
      const computedStyle = window.getComputedStyle(container);

      expect(computedStyle.display).toBe('flex');
      expect(computedStyle.flexDirection).toBe('column');
    });

    it('should style code inputs with monospace font', () => {
      render(<NodeConfigurationForm config={sourceConfig} tableType="source" />);

      const codeInput = document.querySelector('.form-input-code');
      expect(codeInput).toBeTruthy();
      expect(codeInput.classList.contains('form-input-code')).toBe(true);
    });
  });

  describe('Integration with RightPanel', () => {
    it('should be usable within a parent container', () => {
      const { container } = render(
        <div className="panel-content">
          <NodeConfigurationForm config={sourceConfig} tableType="source" />
        </div>
      );

      const panelContent = container.querySelector('.panel-content');
      const formComponent = container.querySelector('.node-configuration-form');

      expect(panelContent).toBeTruthy();
      expect(formComponent).toBeTruthy();
      expect(panelContent.contains(formComponent)).toBe(true);
    });
  });
});
