// E-commerce data pipeline DAG definition
export const pipelineNodes = [
  // Source nodes
  {
    id: 'salesforce_customers',
    type: 'source',
    data: {
      label: 'salesforce_customers',
      tableType: 'source',
      icon: 'table',
      sql: `CREATE OR REFRESH STREAMING TABLE salesforce_customers
AS SELECT *
FROM cloud_files(
  "s3://raw-data/salesforce/customers/",
  "json",
  map("cloudFiles.inferColumnTypes", "true")
)`,
      config: {
        sourceType: 'Cloud Files',
        path: 's3://raw-data/salesforce/customers/',
        format: 'JSON',
        inferSchema: true,
        tableType: 'Streaming Table'
      }
    },
    position: { x: 100, y: 50 }
  },
  {
    id: 'salesforce_purchases',
    type: 'source',
    data: {
      label: 'salesforce_purchases',
      tableType: 'source',
      icon: 'table',
      sql: `CREATE OR REFRESH STREAMING TABLE salesforce_purchases
AS SELECT *
FROM cloud_files(
  "s3://raw-data/salesforce/purchases/",
  "json",
  map("cloudFiles.inferColumnTypes", "true")
)`,
      config: {
        sourceType: 'Cloud Files',
        path: 's3://raw-data/salesforce/purchases/',
        format: 'JSON',
        inferSchema: true,
        tableType: 'Streaming Table'
      }
    },
    position: { x: 100, y: 210 }
  },
  {
    id: 'google_clickstream',
    type: 'source',
    data: {
      label: 'google_clickstream',
      tableType: 'source',
      icon: 'table',
      sql: `CREATE OR REFRESH STREAMING TABLE google_clickstream
AS SELECT *
FROM cloud_files(
  "s3://raw-data/google/clickstream/",
  "json",
  map("cloudFiles.inferColumnTypes", "true")
)`,
      config: {
        sourceType: 'Cloud Files',
        path: 's3://raw-data/google/clickstream/',
        format: 'JSON',
        inferSchema: true,
        tableType: 'Streaming Table'
      }
    },
    position: { x: 100, y: 370 }
  },

  // Staging nodes
  {
    id: 'stage_salesforce',
    type: 'transform',
    data: {
      label: 'stage_salesforce',
      tableType: 'staging',
      icon: 'transform',
      sql: `CREATE OR REFRESH STREAMING TABLE stage_salesforce
AS SELECT
  c.customer_id,
  c.email,
  CONCAT(c.first_name, ' ', c.last_name) as full_name,
  c.location,
  COUNT(p.purchase_id) as total_purchases,
  SUM(p.amount) as total_spent
FROM STREAM(salesforce_customers) c
LEFT JOIN STREAM(salesforce_purchases) p
  ON c.customer_id = p.customer_id
WHERE c.active = true
GROUP BY c.customer_id, c.email, c.first_name, c.last_name, c.location`,
      config: {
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
      }
    },
    position: { x: 450, y: 130 }
  },
  {
    id: 'stage_google',
    type: 'transform',
    data: {
      label: 'stage_google',
      tableType: 'staging',
      icon: 'transform',
      sql: `CREATE OR REFRESH STREAMING TABLE stage_google
AS SELECT
  customer_id,
  COUNT(DISTINCT session_id) as total_sessions,
  COUNT(*) as total_events,
  MAX(timestamp) as last_visit
FROM STREAM(google_clickstream)
WHERE event_type IN ('page_view', 'click', 'purchase')
GROUP BY customer_id`,
      config: {
        sourceTable: 'google_clickstream',
        filters: [{ column: 'event_type', operator: 'IN', value: 'page_view, click, purchase' }],
        groupBy: ['customer_id'],
        aggregations: [
          { column: 'session_id', function: 'COUNT DISTINCT', alias: 'total_sessions' },
          { column: '*', function: 'COUNT', alias: 'total_events' },
          { column: 'timestamp', function: 'MAX', alias: 'last_visit' }
        ],
        tableType: 'Streaming Table'
      }
    },
    position: { x: 450, y: 370 }
  },

  // Aggregation nodes
  {
    id: 'agg_users',
    type: 'transform',
    data: {
      label: 'agg_users',
      tableType: 'aggregate',
      icon: 'transform',
      sql: `CREATE OR REFRESH LIVE TABLE agg_users
AS SELECT
  sf.customer_id,
  sf.full_name,
  sf.location,
  sf.total_spent,
  CASE
    WHEN g.total_sessions > 20 THEN 5
    WHEN g.total_sessions > 10 THEN 4
    WHEN g.total_sessions > 5 THEN 3
    ELSE 2
  END as engagement_score
FROM stage_salesforce sf
LEFT JOIN stage_google g
  ON sf.customer_id = g.customer_id`,
      config: {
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
      }
    },
    position: { x: 800, y: 130 }
  },
  {
    id: 'agg_orders',
    type: 'transform',
    data: {
      label: 'agg_orders',
      tableType: 'aggregate',
      icon: 'transform',
      sql: `CREATE OR REFRESH LIVE TABLE agg_orders
AS SELECT
  DATE(purchase_date) as order_date,
  COUNT(DISTINCT purchase_id) as total_orders,
  SUM(amount) as total_revenue,
  AVG(amount) as avg_order_value
FROM salesforce_purchases
GROUP BY DATE(purchase_date)`,
      config: {
        sourceTable: 'salesforce_purchases',
        groupBy: ['DATE(purchase_date)'],
        aggregations: [
          { column: 'purchase_id', function: 'COUNT DISTINCT', alias: 'total_orders' },
          { column: 'amount', function: 'SUM', alias: 'total_revenue' },
          { column: 'amount', function: 'AVG', alias: 'avg_order_value' }
        ],
        tableType: 'Live Table'
      }
    },
    position: { x: 800, y: 290 }
  },

  // Final report node
  {
    id: 'daily_sales_report',
    type: 'output',
    data: {
      label: 'daily_sales_report',
      tableType: 'output',
      icon: 'chart',
      sql: `CREATE OR REFRESH LIVE TABLE daily_sales_report
AS SELECT
  o.order_date as report_date,
  o.total_revenue,
  o.total_orders,
  COUNT(DISTINCT u.customer_id) as active_customers,
  o.total_revenue / COUNT(DISTINCT u.customer_id) as avg_customer_value
FROM agg_orders o
LEFT JOIN agg_users u
  ON DATE(o.order_date) >= CURRENT_DATE() - INTERVAL 30 DAYS
GROUP BY o.order_date, o.total_revenue, o.total_orders`,
      config: {
        sourceTable: 'agg_orders',
        joinTables: ['agg_users'],
        joinType: 'LEFT JOIN',
        filters: [{ column: 'order_date', operator: '>=', value: 'CURRENT_DATE() - 30 days' }],
        groupBy: ['order_date', 'total_revenue', 'total_orders'],
        computedColumns: [
          {
            name: 'avg_customer_value',
            expression: 'total_revenue / COUNT(DISTINCT customer_id)'
          }
        ],
        tableType: 'Live Table'
      }
    },
    position: { x: 1150, y: 210 }
  }
];

export const pipelineEdges = [
  // Source to staging
  { id: 'e1', source: 'salesforce_customers', target: 'stage_salesforce', animated: true },
  { id: 'e2', source: 'salesforce_purchases', target: 'stage_salesforce', animated: true },
  { id: 'e3', source: 'google_clickstream', target: 'stage_google', animated: true },

  // Staging to aggregations
  { id: 'e4', source: 'stage_salesforce', target: 'agg_users' },
  { id: 'e5', source: 'stage_salesforce', target: 'agg_orders' },
  { id: 'e6', source: 'stage_google', target: 'agg_users' },

  // Aggregations to final report
  { id: 'e7', source: 'agg_users', target: 'daily_sales_report' },
  { id: 'e8', source: 'agg_orders', target: 'daily_sales_report' }
];

// Schema definitions for each table
export const tableSchemas = {
  salesforce_customers: [
    { name: 'customer_id', type: 'INTEGER', primary: true },
    { name: 'email', type: 'VARCHAR' },
    { name: 'first_name', type: 'VARCHAR' },
    { name: 'last_name', type: 'VARCHAR' },
    { name: 'location', type: 'VARCHAR' },
    { name: 'active', type: 'BOOLEAN' },
    { name: 'created_at', type: 'TIMESTAMP' }
  ],
  salesforce_purchases: [
    { name: 'purchase_id', type: 'INTEGER', primary: true },
    { name: 'customer_id', type: 'INTEGER' },
    { name: 'product_id', type: 'INTEGER' },
    { name: 'amount', type: 'DECIMAL' },
    { name: 'quantity', type: 'INTEGER' },
    { name: 'purchase_date', type: 'TIMESTAMP' }
  ],
  google_clickstream: [
    { name: 'session_id', type: 'VARCHAR', primary: true },
    { name: 'customer_id', type: 'INTEGER' },
    { name: 'page_url', type: 'VARCHAR' },
    { name: 'event_type', type: 'VARCHAR' },
    { name: 'timestamp', type: 'TIMESTAMP' }
  ],
  stage_salesforce: [
    { name: 'customer_id', type: 'INTEGER', primary: true },
    { name: 'email', type: 'VARCHAR' },
    { name: 'full_name', type: 'VARCHAR' },
    { name: 'location', type: 'VARCHAR' },
    { name: 'total_purchases', type: 'INTEGER' },
    { name: 'total_spent', type: 'DECIMAL' }
  ],
  stage_google: [
    { name: 'customer_id', type: 'INTEGER', primary: true },
    { name: 'total_sessions', type: 'INTEGER' },
    { name: 'total_events', type: 'INTEGER' },
    { name: 'last_visit', type: 'TIMESTAMP' }
  ],
  agg_users: [
    { name: 'customer_id', type: 'INTEGER', primary: true },
    { name: 'full_name', type: 'VARCHAR' },
    { name: 'location', type: 'VARCHAR' },
    { name: 'total_spent', type: 'DECIMAL' },
    { name: 'engagement_score', type: 'INTEGER' }
  ],
  agg_orders: [
    { name: 'order_date', type: 'DATE', primary: true },
    { name: 'total_orders', type: 'INTEGER' },
    { name: 'total_revenue', type: 'DECIMAL' },
    { name: 'avg_order_value', type: 'DECIMAL' }
  ],
  daily_sales_report: [
    { name: 'report_date', type: 'DATE', primary: true },
    { name: 'total_revenue', type: 'DECIMAL' },
    { name: 'total_orders', type: 'INTEGER' },
    { name: 'active_customers', type: 'INTEGER' },
    { name: 'avg_customer_value', type: 'DECIMAL' }
  ]
};
