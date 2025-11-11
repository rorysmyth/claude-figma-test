// Mock data generator for realistic e-commerce data
const locations = ['Europe', 'North America', 'Asia', 'South America'];
const firstNames = ['John', 'Sarah', 'Michael', 'Emma', 'David', 'Lisa', 'James', 'Anna', 'Robert', 'Maria'];
const lastNames = ['Smith', 'Johnson', 'Brown', 'Davis', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson'];
const eventTypes = ['page_view', 'click', 'purchase', 'add_to_cart'];

function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDecimal(min, max, decimals = 2) {
  return (Math.random() * (max - min) + min).toFixed(decimals);
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function formatTimestamp(date) {
  return date.toISOString();
}

export function generateMockData(tableName, rowCount = 100) {
  const generators = {
    salesforce_customers: () => ({
      customer_id: randomInt(1000, 9999),
      email: `${randomElement(firstNames).toLowerCase()}${randomInt(1, 999)}@example.com`,
      first_name: randomElement(firstNames),
      last_name: randomElement(lastNames),
      location: randomElement(locations),
      active: Math.random() > 0.2,
      created_at: formatTimestamp(randomDate(new Date(2020, 0, 1), new Date()))
    }),

    salesforce_purchases: () => ({
      purchase_id: randomInt(10000, 99999),
      customer_id: randomInt(1000, 9999),
      product_id: randomInt(100, 999),
      amount: randomDecimal(10, 500),
      quantity: randomInt(1, 5),
      purchase_date: formatTimestamp(randomDate(new Date(2023, 0, 1), new Date()))
    }),

    google_clickstream: () => ({
      session_id: `sess_${randomInt(100000, 999999)}`,
      customer_id: randomInt(1000, 9999),
      page_url: `/product/${randomInt(100, 999)}`,
      event_type: randomElement(eventTypes),
      timestamp: formatTimestamp(randomDate(new Date(2024, 0, 1), new Date()))
    }),

    stage_salesforce: () => {
      const firstName = randomElement(firstNames);
      const lastName = randomElement(lastNames);
      return {
        customer_id: randomInt(1000, 9999),
        email: `${firstName.toLowerCase()}${randomInt(1, 999)}@example.com`,
        full_name: `${firstName} ${lastName}`,
        location: randomElement(['Europe', 'North America']),
        total_purchases: randomInt(1, 50),
        total_spent: randomDecimal(100, 5000)
      };
    },

    stage_google: () => ({
      customer_id: randomInt(1000, 9999),
      total_sessions: randomInt(5, 100),
      total_events: randomInt(20, 500),
      last_visit: formatTimestamp(randomDate(new Date(2024, 10, 1), new Date()))
    }),

    agg_users: () => {
      const firstName = randomElement(firstNames);
      const lastName = randomElement(lastNames);
      return {
        customer_id: randomInt(1000, 9999),
        full_name: `${firstName} ${lastName}`,
        location: randomElement(['Europe', 'North America']),
        total_spent: randomDecimal(500, 10000),
        engagement_score: randomInt(50, 1000)
      };
    },

    agg_orders: () => ({
      order_date: formatDate(randomDate(new Date(2024, 9, 1), new Date())),
      total_orders: randomInt(50, 500),
      total_revenue: randomDecimal(5000, 50000),
      avg_order_value: randomDecimal(50, 300)
    }),

    daily_sales_report: () => ({
      report_date: formatDate(randomDate(new Date(2024, 9, 1), new Date())),
      total_revenue: randomDecimal(10000, 100000),
      total_orders: randomInt(100, 1000),
      active_customers: randomInt(50, 500),
      avg_customer_value: randomDecimal(100, 500)
    })
  };

  const generator = generators[tableName];
  if (!generator) {
    return [];
  }

  const data = [];
  for (let i = 0; i < rowCount; i++) {
    data.push(generator());
  }

  return data;
}
