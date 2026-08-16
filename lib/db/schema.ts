import { pgTable, serial, text, numeric, date, timestamp, unique } from "drizzle-orm/pg-core"

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  type: text("type").notNull().default("expense"),
  category: text("category").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  note: text("note"),
  occurredOn: date("occurred_on").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const budgets = pgTable(
  "budgets",
  {
    id: serial("id").primaryKey(),
    category: text("category").notNull(),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    month: text("month").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    categoryMonth: unique().on(t.category, t.month),
  }),
)

export type Transaction = typeof transactions.$inferSelect
export type Budget = typeof budgets.$inferSelect
