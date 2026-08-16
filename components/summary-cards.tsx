import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react"
import { Card } from "@/components/ui/card"
import { formatCNY } from "@/lib/constants"

export function SummaryCards({
  income,
  expense,
}: {
  income: number
  expense: number
}) {
  const balance = income - expense
  const items = [
    {
      label: "本月支出",
      value: expense,
      icon: ArrowDownRight,
      className: "text-expense",
      bg: "bg-expense/10",
    },
    {
      label: "本月收入",
      value: income,
      icon: ArrowUpRight,
      className: "text-income",
      bg: "bg-income/10",
    },
    {
      label: "本月结余",
      value: balance,
      icon: Wallet,
      className: balance >= 0 ? "text-income" : "text-expense",
      bg: "bg-primary/10",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label} className="flex flex-row items-center gap-4 p-5">
          <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${item.bg}`}>
            <item.icon className={`size-5 ${item.className}`} />
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm text-muted-foreground">{item.label}</span>
            <span className={`font-mono text-xl font-semibold tabular-nums ${item.className}`}>
              {formatCNY(item.value)}
            </span>
          </div>
        </Card>
      ))}
    </div>
  )
}
