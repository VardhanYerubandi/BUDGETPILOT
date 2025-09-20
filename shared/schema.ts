import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, jsonb, unique, index } from "drizzle-orm/pg-core";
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
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  monthlyRevenue: decimal("monthly_revenue", { precision: 15, scale: 2 }).notNull(),
  initialCash: decimal("initial_cash", { precision: 15, scale: 2 }).notNull(),
  marketingSpend: decimal("marketing_spend", { precision: 15, scale: 2 }).notNull(),
  engineerCount: integer("engineer_count").notNull(),
  engineerSalary: decimal("engineer_salary", { precision: 15, scale: 2 }).notNull(),
  otherExpenses: decimal("other_expenses", { precision: 15, scale: 2 }).notNull(),
  productPrice: decimal("product_price", { precision: 15, scale: 2 }).notNull(),
  productCogs: decimal("product_cogs", { precision: 15, scale: 2 }).notNull(),
  revenueGrowthRate: decimal("revenue_growth_rate", { precision: 5, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  data: jsonb("data"),
}, (table) => ({
  userIdIdx: index("scenarios_user_id_idx").on(table.userId),
  createdAtIdx: index("scenarios_created_at_idx").on(table.createdAt),
}));

export const usageTracking = pgTable("usage_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  scenarioCount: integer("scenario_count").notNull().default(0),
  reportCount: integer("report_count").notNull().default(0),
  totalBilled: decimal("total_billed", { precision: 10, scale: 2 }).notNull().default("0"),
  lastUsed: timestamp("last_used").notNull().default(sql`now()`),
}, (table) => ({
  userIdUnique: unique("usage_tracking_user_id_unique").on(table.userId),
}));

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
}, (table) => ({
  tokenIdx: index("sessions_token_idx").on(table.token),
  userIdIdx: index("sessions_user_id_idx").on(table.userId),
}));

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  scenarios: many(scenarios),
  usageTracking: many(usageTracking),
  sessions: many(sessions),
}));

export const scenariosRelations = relations(scenarios, ({ one }) => ({
  user: one(users, {
    fields: [scenarios.userId],
    references: [users.id],
  }),
}));

export const usageTrackingRelations = relations(usageTracking, ({ one }) => ({
  user: one(users, {
    fields: [usageTracking.userId],
    references: [users.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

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

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
});

// Financial calculation types - with coercion for number inputs
export const financialScenarioSchema = z.object({
  name: z.string().min(1, "Scenario name is required"),
  monthlyRevenue: z.coerce.number().min(0, "Revenue must be positive"),
  initialCash: z.coerce.number().min(0, "Initial cash must be positive"),
  marketingSpend: z.coerce.number().min(0, "Marketing spend must be positive"),
  engineerCount: z.coerce.number().int().min(0, "Engineer count must be a positive integer"),
  engineerSalary: z.coerce.number().min(0, "Engineer salary must be positive"),
  otherExpenses: z.coerce.number().min(0, "Other expenses must be positive"),
  productPrice: z.coerce.number().min(0, "Product price must be positive"),
  productCogs: z.coerce.number().min(0, "Product COGS must be positive"),
  revenueGrowthRate: z.coerce.number().min(-100, "Growth rate must be above -100%").max(1000, "Growth rate must be below 1000%"),
});

// Database scenario schema - converts numbers to strings for decimal storage
export const dbScenarioSchema = financialScenarioSchema.extend({
  userId: z.string(),
}).transform((data) => ({
  ...data,
  monthlyRevenue: data.monthlyRevenue.toString(),
  initialCash: data.initialCash.toString(),
  marketingSpend: data.marketingSpend.toString(),
  engineerSalary: data.engineerSalary.toString(),
  otherExpenses: data.otherExpenses.toString(),
  productPrice: data.productPrice.toString(),
  productCogs: data.productCogs.toString(),
  revenueGrowthRate: data.revenueGrowthRate.toString(),
}));

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertScenario = z.infer<typeof insertScenarioSchema>;
export type Scenario = typeof scenarios.$inferSelect;
export type InsertUsage = z.infer<typeof insertUsageSchema>;
export type Usage = typeof usageTracking.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;
export type FinancialScenario = z.infer<typeof financialScenarioSchema>;
export type DbScenario = z.infer<typeof dbScenarioSchema>;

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
