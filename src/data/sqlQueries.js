// SQL queries for each node in the pipeline
export const sqlQueries = {
  salesforce_customers: `-- Source table: Raw customer data from Salesforce
SELECT
  customer_id,
  email,
  first_name,
  last_name,
  location,
  active,
  created_at
FROM raw.salesforce_customers`,

  salesforce_purchases: `-- Source table: Raw purchase data from Salesforce
SELECT
  purchase_id,
  customer_id,
  product_id,
  amount,
  quantity,
  purchase_date
FROM raw.salesforce_purchases`,

  google_clickstream: `-- Source table: Raw clickstream events from Google Analytics
SELECT
  session_id,
  customer_id,
  page_url,
  event_type,
  timestamp
FROM raw.google_clickstream`,

  stage_salesforce: `-- Staging: Combine customer and purchase data
CREATE MATERIALIZED VIEW stage_salesforce AS
SELECT
  c.customer_id,
  c.email,
  CONCAT(c.first_name, ' ', c.last_name) AS full_name,
  c.location,
  COUNT(p.purchase_id) AS total_purchases,
  COALESCE(SUM(p.amount), 0) AS total_spent
FROM salesforce_customers c
LEFT JOIN salesforce_purchases p
  ON c.customer_id = p.customer_id
WHERE c.location IN ('Europe', 'North America')
  AND c.active = true
GROUP BY c.customer_id, c.email, c.first_name, c.last_name, c.location`,

  stage_google: `-- Staging: Aggregate clickstream data by customer
CREATE MATERIALIZED VIEW stage_google AS
SELECT
  customer_id,
  COUNT(DISTINCT session_id) AS total_sessions,
  COUNT(*) AS total_events,
  MAX(timestamp) AS last_visit
FROM google_clickstream
WHERE event_type IN ('page_view', 'click', 'purchase')
GROUP BY customer_id`,

  agg_users: `-- Aggregate: User engagement metrics
CREATE MATERIALIZED VIEW agg_users AS
SELECT
  sf.customer_id,
  sf.full_name,
  sf.location,
  sf.total_spent,
  CASE
    WHEN sg.total_sessions IS NULL THEN 0
    ELSE (sg.total_sessions * 10 + sg.total_events)
  END AS engagement_score
FROM stage_salesforce sf
LEFT JOIN stage_google sg
  ON sf.customer_id = sg.customer_id
ORDER BY total_spent DESC`,

  agg_orders: `-- Aggregate: Daily order metrics
CREATE MATERIALIZED VIEW agg_orders AS
SELECT
  DATE(p.purchase_date) AS order_date,
  COUNT(DISTINCT p.purchase_id) AS total_orders,
  SUM(p.amount) AS total_revenue,
  AVG(p.amount) AS avg_order_value
FROM salesforce_purchases p
INNER JOIN salesforce_customers c
  ON p.customer_id = c.customer_id
WHERE c.active = true
GROUP BY DATE(p.purchase_date)
ORDER BY order_date DESC`,

  daily_sales_report: `-- Final Report: Daily sales summary
CREATE MATERIALIZED VIEW daily_sales_report AS
SELECT
  ao.order_date AS report_date,
  ao.total_revenue,
  ao.total_orders,
  COUNT(DISTINCT au.customer_id) AS active_customers,
  ao.total_revenue / NULLIF(COUNT(DISTINCT au.customer_id), 0) AS avg_customer_value
FROM agg_orders ao
LEFT JOIN agg_users au
  ON DATE(au.engagement_score) = ao.order_date
GROUP BY ao.order_date, ao.total_revenue, ao.total_orders
ORDER BY report_date DESC
LIMIT 30`
};
