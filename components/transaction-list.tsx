"use client"

import { useMemo, useState, useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { deleteTransaction, type TransactionView } from "@/app/actions/transactions"
import { formatAmount, categoryColor } from "@/lib/constants"

function groupByDate(txs: TransactionView[]) {
  const groups = new Map<string, TransactionView[]>()
  for (const t of txs) {
    const arr = groups.get(t.occurredOn) ?? []
    arr.push(t)
    groups.set(t.occurredOn, arr)
  }
  return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]))
}

export function TransactionList({ transactions }: { transactions: TransactionView[] }) {
  const [filter, setFilter] = useState<"all" | "expense" | "income">("all")
  const [category, setCategory] = useState<string>("all")
  const [isPending, startTransition] = useTransition()

  const categories = useMemo(() => {
    return Array.from(new Set(transactions.map((t) => t.category)))
  }, [transactions])

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filter !== "all" && t.type !== filter) return false
      if (category !== "all" && t.category !== category) return false
      return true
    })
  }, [transactions, filter, category])

  const grouped = groupByDate(filtered)

  function handleDelete(id: number) {
    startTransition(async () => {
      try {
        await deleteTransaction(id)
        toast.success("已删除")
      } catch {
        toast.error("删除失败")
      }
    })
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>账单明细</CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-muted p-1 text-sm">
            {(["all", "expense", "income"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1 font-medium transition-colors ${
                  filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                {f === "all" ? "全部" : f === "expense" ? "支出" : "收入"}
              </button>
            ))}
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="分类" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部分类</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {grouped.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">暂无记录，点击右上角「记一笔」开始记账。</p>
        ) : (
          <div className="flex flex-col gap-6">
            {grouped.map(([date, items]) => {
              const dayTotal = items.reduce((acc, t) => acc + (t.type === "expense" ? -t.amount : t.amount), 0)
              return (
                <div key={date} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
                    <span>{date}</span>
                    <span className="font-mono">
                      {dayTotal >= 0 ? "+" : "-"}¥{formatAmount(Math.abs(dayTotal))}
                    </span>
                  </div>
                  <div className="divide-y divide-border rounded-lg border border-border">
                    {items.map((t) => (
                      <div key={t.id} className="group flex items-center gap-3 px-3 py-2.5">
                        <span
                          className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-primary-foreground"
                          style={{ backgroundColor: categoryColor(t.category) }}
                          aria-hidden="true"
                        >
                          {t.category.slice(0, 1)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{t.category}</span>
                            {t.type === "income" && (
                              <Badge variant="secondary" className="text-income">
                                收入
                              </Badge>
                            )}
                          </div>
                          {t.note && <p className="truncate text-xs text-muted-foreground">{t.note}</p>}
                        </div>
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums ${
                            t.type === "expense" ? "text-expense" : "text-income"
                          }`}
                        >
                          {t.type === "expense" ? "-" : "+"}¥{formatAmount(t.amount)}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                          disabled={isPending}
                          onClick={() => handleDelete(t.id)}
                          aria-label="删除记录"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    ))}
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
