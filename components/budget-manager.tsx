"use client"

import type React from "react"

import { useMemo, useState, useTransition } from "react"
import { Trash2, Plus } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { upsertBudget, deleteBudget, type BudgetView } from "@/app/actions/budgets"
import { EXPENSE_CATEGORIES, formatAmount, formatCNY, categoryColor } from "@/lib/constants"
import type { TransactionView } from "@/app/actions/transactions"
import { inMonth } from "@/lib/stats"

export function BudgetManager({
  budgets,
  transactions,
  month,
}: {
  budgets: BudgetView[]
  transactions: TransactionView[]
  month: string
}) {
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [amount, setAmount] = useState("")
  const [isPending, startTransition] = useTransition()

  const spentByCategory = useMemo(() => {
    const map = new Map<string, number>()
    for (const t of inMonth(transactions, month)) {
      if (t.type !== "expense") continue
      map.set(t.category, (map.get(t.category) ?? 0) + t.amount)
    }
    return map
  }, [transactions, month])

  const totalBudget = budgets.reduce((acc, b) => acc + b.amount, 0)
  const totalSpent = budgets.reduce((acc, b) => acc + (spentByCategory.get(b.category) ?? 0), 0)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const value = Number.parseFloat(amount)
    if (!Number.isFinite(value) || value < 0) {
      toast.error("请输入有效的预算金额")
      return
    }
    startTransition(async () => {
      try {
        await upsertBudget({ category, amount: value, month })
        toast.success("预算已保存")
        setAmount("")
        setOpen(false)
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "保存失败")
      }
    })
  }

  function handleDelete(id: number) {
    startTransition(async () => {
      try {
        await deleteBudget(id)
        toast.success("已删除预算")
      } catch {
        toast.error("删除失败")
      }
    })
  }

  const sorted = [...budgets].sort((a, b) => {
    const ra = (spentByCategory.get(a.category) ?? 0) / (a.amount || 1)
    const rb = (spentByCategory.get(b.category) ?? 0) / (b.amount || 1)
    return rb - ra
  })

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>预算管理</CardTitle>
          <CardDescription>
            本月已用 {formatCNY(totalSpent)} / 预算 {formatCNY(totalBudget)}
          </CardDescription>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2 bg-transparent">
              <Plus className="size-4" />
              设置预算
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>设置分类预算</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <Label>分类</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="budget-amount">每月预算</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    ¥
                  </span>
                  <Input
                    id="budget-amount"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-8 font-mono"
                    autoFocus
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isPending} className="w-full">
                  {isPending ? "保存中…" : "保存"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {sorted.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">还没有设置预算，点击「设置预算」开始规划。</p>
        ) : (
          <div className="grid gap-4">
            {sorted.map((b) => {
              const spent = spentByCategory.get(b.category) ?? 0
              const ratio = b.amount > 0 ? spent / b.amount : 0
              const pct = Math.min(ratio * 100, 100)
              const over = spent > b.amount
              return (
                <div key={b.id} className="group flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: categoryColor(b.category) }}
                        aria-hidden="true"
                      />
                      <span className="font-medium">{b.category}</span>
                      {over && <span className="text-xs font-medium text-expense">超支</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm tabular-nums text-muted-foreground">
                        ¥{formatAmount(spent)} / ¥{formatAmount(b.amount)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-6 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => handleDelete(b.id)}
                        disabled={isPending}
                        aria-label={`删除${b.category}预算`}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: over ? "var(--expense)" : categoryColor(b.category),
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
