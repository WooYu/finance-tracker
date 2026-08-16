"use client"

import { useMemo, useState } from "react"
import { PiggyBank } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AddTransactionDialog } from "@/components/add-transaction-dialog"
import { SummaryCards } from "@/components/summary-cards"
import { TransactionList } from "@/components/transaction-list"
import { BudgetManager } from "@/components/budget-manager"
import { Statistics } from "@/components/statistics"
import type { TransactionView } from "@/app/actions/transactions"
import type { BudgetView } from "@/app/actions/budgets"
import { inMonth, listMonths, sumBy } from "@/lib/stats"

export function Dashboard({
  transactions,
  budgets,
  currentMonthValue,
}: {
  transactions: TransactionView[]
  budgets: BudgetView[]
  currentMonthValue: string
}) {
  const months = useMemo(() => listMonths(transactions), [transactions])
  const [month, setMonth] = useState(currentMonthValue)

  const monthTxs = useMemo(() => inMonth(transactions, month), [transactions, month])
  const income = sumBy(monthTxs, "income")
  const expense = sumBy(monthTxs, "expense")

  // Budgets are loaded for the current month only; show them on the current month view.
  const monthBudgets = month === currentMonthValue ? budgets : []

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <PiggyBank className="size-5" />
            </span>
            <div className="leading-tight">
              <h1 className="text-base font-semibold">记账本</h1>
              <p className="text-xs text-muted-foreground">分类记账 · 预算 · 统计</p>
            </div>
          </div>
          <AddTransactionDialog />
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted-foreground">数据月份</h2>
          <Select value={month} onValueChange={setMonth}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map((m) => (
                <SelectItem key={m} value={m}>
                  {m.replace("-", " 年 ")} 月
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <SummaryCards income={income} expense={expense} />

        <Tabs defaultValue="bills" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="bills">账单</TabsTrigger>
            <TabsTrigger value="budget">预算</TabsTrigger>
            <TabsTrigger value="stats">统计</TabsTrigger>
          </TabsList>

          <TabsContent value="bills" className="mt-4">
            <TransactionList transactions={monthTxs} />
          </TabsContent>

          <TabsContent value="budget" className="mt-4">
            {month === currentMonthValue ? (
              <BudgetManager budgets={monthBudgets} transactions={transactions} month={month} />
            ) : (
              <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                预算管理仅支持当前月份（{currentMonthValue}）。
              </div>
            )}
          </TabsContent>

          <TabsContent value="stats" className="mt-4">
            <Statistics transactions={transactions} month={month} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
