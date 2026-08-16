"use server"

import { db } from "@/lib/db"
import { transactions } from "@/lib/db/schema"
import { desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type TransactionInput = {
  type: "expense" | "income"
  category: string
  amount: number
  note?: string
  occurredOn: string
}

export async function getTransactions() {
  const rows = await db.select().from(transactions).orderBy(desc(transactions.occurredOn), desc(transactions.id))
  return rows.map((r) => ({
    id: r.id,
    type: r.type as "expense" | "income",
    category: r.category,
    amount: Number(r.amount),
    note: r.note ?? "",
    occurredOn: r.occurredOn,
  }))
}

export type TransactionView = Awaited<ReturnType<typeof getTransactions>>[number]

export async function addTransaction(input: TransactionInput) {
  if (!input.category || !Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error("请输入有效的分类和金额")
  }
  await db.insert(transactions).values({
    type: input.type,
    category: input.category,
    amount: input.amount.toFixed(2),
    note: input.note?.trim() || null,
    occurredOn: input.occurredOn,
  })
  revalidatePath("/")
}

export async function deleteTransaction(id: number) {
  await db.delete(transactions).where(eq(transactions.id, id))
  revalidatePath("/")
}
