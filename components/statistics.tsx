"use client"

import { useMemo } from "react"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  Legend,
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCNY, categoryColor, formatAmount } from "@/lib/constants"
import type { TransactionView } from "@/app/actions/transactions"
import { byCategory, dailySeries, inMonth, monthlySeries } from "@/lib/stats"

function CurrencyTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-md">
      {label != null && <p className="mb-1 font-medium text-popover-foreground">{label}</p>}
      {payload.map((p: any) => (
        <p key={p.name} className="flex items-center gap-2 text-popover-foreground">
          <span className="size-2 rounded-full" style={{ backgroundColor: p.color ?? p.payload?.fill }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="ml-auto font-mono tabular-nums">{formatCNY(Number(p.value))}</span>
        </p>
      ))}
    </div>
  )
}

export function Statistics({
  transactions,
  month,
}: {
  transactions: TransactionView[]
  month: string
}) {
  const monthTxs = useMemo(() => inMonth(transactions, month), [transactions, month])
  const expensePie = useMemo(() => byCategory(monthTxs, "expense"), [monthTxs])
  const incomePie = useMemo(() => byCategory(monthTxs, "income"), [monthTxs])
  const daily = useMemo(() => dailySeries(transactions, month), [transactions, month])
  const monthly = useMemo(() => monthlySeries(transactions, 6), [transactions])

  const totalExpense = expensePie.reduce((a, b) => a + b.amount, 0)

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>本月支出构成</CardTitle>
          <CardDescription>按分类查看支出占比</CardDescription>
        </CardHeader>
        <CardContent>
          {expensePie.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">本月暂无支出</p>
          ) : (
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="h-56 w-full sm:w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expensePie}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius="58%"
                      outerRadius="88%"
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {expensePie.map((entry) => (
                        <Cell key={entry.category} fill={categoryColor(entry.category)} />
                      ))}
                    </Pie>
                    <Tooltip content={<CurrencyTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="flex w-full flex-col gap-2 sm:w-1/2">
                {expensePie.map((e) => (
                  <li key={e.category} className="flex items-center gap-2 text-sm">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: categoryColor(e.category) }}
                      aria-hidden="true"
                    />
                    <span className="flex-1">{e.category}</span>
                    <span className="font-mono tabular-nums text-muted-foreground">
                      {totalExpense > 0 ? Math.round((e.amount / totalExpense) * 100) : 0}%
                    </span>
                    <span className="w-20 text-right font-mono tabular-nums">¥{formatAmount(e.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>本月收入构成</CardTitle>
          <CardDescription>按来源查看收入占比</CardDescription>
        </CardHeader>
        <CardContent>
          {incomePie.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">本月暂无收入</p>
          ) : (
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="h-56 w-full sm:w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={incomePie}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius="58%"
                      outerRadius="88%"
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {incomePie.map((entry) => (
                        <Cell key={entry.category} fill={categoryColor(entry.category)} />
                      ))}
                    </Pie>
                    <Tooltip content={<CurrencyTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="flex w-full flex-col gap-2 sm:w-1/2">
                {incomePie.map((e) => (
                  <li key={e.category} className="flex items-center gap-2 text-sm">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: categoryColor(e.category) }}
                      aria-hidden="true"
                    />
                    <span className="flex-1">{e.category}</span>
                    <span className="w-20 text-right font-mono tabular-nums">¥{formatAmount(e.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>本月每日趋势</CardTitle>
          <CardDescription>逐日收入与支出变化</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--expense)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--expense)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--income)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--income)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                  minTickGap={24}
                />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} width={48} />
                <Tooltip content={<CurrencyTooltip />} />
                <Area
                  type="monotone"
                  dataKey="支出"
                  stroke="var(--expense)"
                  strokeWidth={2}
                  fill="url(#expenseFill)"
                />
                <Area
                  type="monotone"
                  dataKey="收入"
                  stroke="var(--income)"
                  strokeWidth={2}
                  fill="url(#incomeFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>近 6 个月对比</CardTitle>
          <CardDescription>按月份查看收支总额</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} width={48} />
                <Tooltip content={<CurrencyTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="收入" fill="var(--income)" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="支出" fill="var(--expense)" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
