
export interface SalesRecord {
  id: string;
  date: string; // YYYY-MM-DD
  salesperson: string;
  sales_amount: number; // In thousands
  visit_count: number;
  planned_sales: number; // In thousands
  planned_visits: number;
  updated_at: number; // Unix timestamp
}
