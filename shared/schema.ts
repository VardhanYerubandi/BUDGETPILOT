import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const scenarios = pgTable("scenarios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  userId: varchar("user_id").references(() => users.id),
  monthlyRevenue: decimal("monthly_revenue", { precision: 15, scale: 2 }).notNull(),
  initialCash: decimal("initial_cash", { precision: 15, scale: 2 }).notNull(),
  marketingSpend: decimal("marketing_spend", { precision: 15, scale: 2 }).notNull(),
  engineerCount: integer("engineer_count").notNull(),
  engineerSalary: decimal("engineer_salary", { precision: 15, scale: 2 }).notNull(),
  otherExpenses: decimal("other_expenses", { precision: 15, scale: 2 }).notNull(),
  productPrice: decimal("product_price", { precision: 15, scale: 2 }).notNull(),
  productCogs: decimal("product_cogs", { precision: 15, scale: 2 }).notNull(),
  revenueGrowthRate: decimal("revenue_growth_rate", { precision: 5, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
  data: jsonb("data"),
});

export const usageTracking = pgTable("usage_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  scenarioCount: integer("scenario_count").default(0),
  reportCount: integer("report_count").default(0),
  totalBilled: decimal("total_billed", { precision: 10, scale: 2 }).default("0"),
  lastUsed: timestamp("last_used").default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertScenarioSchema = createInsertSchema(scenarios).omit({
  id: true,
  createdAt: true,
});

export const insertUsageSchema = createInsertSchema(usageTracking).omit({
  id: true,
  lastUsed: true,
});

// Financial calculation types
export const financialScenarioSchema = z.object({
  name: z.string().min(1, "Scenario name is required"),
  monthlyRevenue: z.number().min(0, "Revenue must be positive"),
  initialCash: z.number().min(0, "Initial cash must be positive"),
  marketingSpend: z.number().min(0, "Marketing spend must be positive"),
  engineerCount: z.number().int().min(0, "Engineer count must be a positive integer"),
  engineerSalary: z.number().min(0, "Engineer salary must be positive"),
  otherExpenses: z.number().min(0, "Other expenses must be positive"),
  productPrice: z.number().min(0, "Product price must be positive"),
  productCogs: z.number().min(0, "Product COGS must be positive"),
  revenueGrowthRate: z.number().min(-100, "Growth rate must be above -100%").max(1000, "Growth rate must be below 1000%"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertScenario = z.infer<typeof insertScenarioSchema>;
export type Scenario = typeof scenarios.$inferSelect;
export type InsertUsage = z.infer<typeof insertUsageSchema>;
export type Usage = typeof usageTracking.$inferSelect;
export type FinancialScenario = z.infer<typeof financialScenarioSchema>;

// Financial forecast result types
export interface ForecastResult {
  runwayMonths: number;
  cashFlow: Array<{
    month: number;
    revenue: number;
    expenses: number;
    netCashFlow: number;
    cumulativeCash: number;
  }>;
  metrics: {
    monthlyBurnRate: number;
    breakEvenMonth: number | null;
    totalRevenue12M: number;
    totalExpenses12M: number;
    profitMargin: number;
    revenueGrowthMoM: number;
  };
}
