"use server"

import { db } from "@/lib/db"
import { budgets } from "@/lib/db/schema"
import { and, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export async function getBudgets(month: string) {
  const rows = await db.select().from(budgets).where(eq(budgets.month, month))
  return rows.map((r) => ({
    id: r.id,
    category: r.category,
    amount: Number(r.amount),
    month: r.month,
  }))
}

export type BudgetView = Awaited<ReturnType<typeof getBudgets>>[number]

export async function upsertBudget(input: { category: string; amount: number; month: string }) {
  if (!input.category || !Number.isFinite(input.amount) || input.amount < 0) {
    throw new Error("请输入有效的分类和预算金额")
  }
  await db
    .insert(budgets)
    .values({
      category: input.category,
      amount: input.amount.toFixed(2),
      month: input.month,
    })
    .onConflictDoUpdate({
      target: [budgets.category, budgets.month],
      set: { amount: input.amount.toFixed(2) },
    })
  revalidatePath("/")
}

export async function deleteBudget(id: number) {
  await db.delete(budgets).where(eq(budgets.id, id))
  revalidatePath("/")
}

export async function deleteBudgetByCategory(category: string, month: string) {
  await db.delete(budgets).where(and(eq(budgets.category, category), eq(budgets.month, month)))
  revalidatePath("/")
}
