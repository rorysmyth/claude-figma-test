# ETL Data Pipeline Interface

An interactive data engineering interface for visualizing and managing SQL-based ETL pipelines, inspired by modern data transformation tools.

## Features

### 🎨 4-Panel Resizable Layout
- **Left Panel**: Collapsible schema browser with table/column hierarchies
- **Center Panel**: Interactive DAG visualization using React Flow
- **Right Panel**: SQL code viewer with syntax highlighting
- **Bottom Panel**: Live data preview with mock e-commerce data

### 🔄 E-commerce Analytics Pipeline
The application includes a complete e-commerce data transformation pipeline:

**Sources** (Raw data)
- `salesforce_customers` - Customer information
- `salesforce_purchases` - Purchase transactions
- `google_clickstream` - User behavior events

**Staging** (Data cleaning)
- `stage_salesforce` - Combined customer and purchase data
- `stage_google` - Aggregated clickstream metrics

**Aggregates** (Business logic)
- `agg_users` - User engagement metrics
- `agg_orders` - Daily order statistics

**Output** (Final reports)
- `daily_sales_report` - Comprehensive daily sales summary

### 💡 Key Interactions

1. **Synchronized Selection**: Click any table in the left sidebar or node in the DAG to:
   - Highlight the node in the DAG visualization
   - Display SQL code in the right panel
   - Show data preview in the bottom panel

2. **Collapsible Tables**: Expand/collapse tables to view column schemas with:
   - Column names and data types
   - Primary key indicators
   - Visual hierarchy

3. **Resizable Panels**: Drag panel dividers to customize your workspace layout

4. **Interactive DAG**:
   - Color-coded nodes by transformation type
   - Animated edges showing data flow
   - Zoom and pan controls
   - Mini-map for navigation

5. **Data Preview**:
   - Realistic mock data generation
   - Adjustable row counts (10/50/100/500)
   - Type-specific formatting (booleans, numbers, nulls)

## Technology Stack

- **React 19** - UI framework
- **React Flow** - DAG visualization library
- **react-resizable-panels** - Panel layout management
- **Vite** - Build tool and dev server

## Design System

Matches the Figma design specifications:

### Colors
- Primary: `#3b82f6` (Blue)
- Background: `#ffffff` (White)
- Border: `#e8ecf0` (Light Gray)
- Text Primary: `#11171c` (Dark)
- Text Secondary: `#5f7281` (Gray)

### Typography
- Font: SF Pro Text (system fallbacks)
- Sizes: 11px - 16px
- Weights: 400 (Regular), 500 (Medium), 600 (Semibold)

### Spacing
- Border radius: 4px
- Standard padding: 8px, 12px, 16px
- Border width: 1px

## Getting Started

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

Visit `http://localhost:3000` to view the application.

### Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── ResizableLayout.jsx   # Main 4-panel layout
│   ├── LeftPanel.jsx          # Schema browser
│   ├── CenterPanel.jsx        # React Flow DAG
│   ├── RightPanel.jsx         # SQL code viewer
│   ├── BottomPanel.jsx        # Data preview table
│   └── *.css                  # Component styles
├── data/
│   ├── pipelineNodes.js       # DAG definition & schemas
│   ├── sqlQueries.js          # SQL for each node
│   └── mockData.js            # Mock data generator
├── App.jsx                    # Main application
└── main.jsx                   # React entry point
```

## Usage Tips

1. **Explore the Pipeline**: Click on any node in the DAG to see its SQL transformation and output data

2. **Navigate the Schema**: Use the left sidebar to browse all tables and their columns

3. **Customize Your View**: Drag the panel dividers to create your preferred workspace layout

4. **Understand Data Flow**: Follow the animated edges in the DAG to see how data flows from sources through transformations to the final report

5. **Copy SQL**: Use the copy button in the SQL panel to copy queries to your clipboard

## Future Enhancements

- Live SQL execution (connect to real database)
- Query editing and validation
- Pipeline execution with progress tracking
- Data lineage visualization
- Export capabilities (CSV, JSON)
- Dark mode support
- Collaborative features

## License

MIT
