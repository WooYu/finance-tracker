import type { TransactionView } from "@/app/actions/transactions"

export function monthOf(dateStr: string): string {
  return dateStr.slice(0, 7)
}

export function inMonth(txs: TransactionView[], month: string) {
  return txs.filter((t) => monthOf(t.occurredOn) === month)
}

export function sumBy(txs: TransactionView[], type: "expense" | "income") {
  return txs.filter((t) => t.type === type).reduce((acc, t) => acc + t.amount, 0)
}

export function byCategory(txs: TransactionView[], type: "expense" | "income") {
  const map = new Map<string, number>()
  for (const t of txs) {
    if (t.type !== type) continue
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount)
  }
  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
}

// Daily net/expense series across the given month (YYYY-MM)
export function dailySeries(txs: TransactionView[], month: string) {
  const [y, m] = month.split("-").map(Number)
  const days = new Date(y, m, 0).getDate()
  const expenseByDay = new Map<number, number>()
  const incomeByDay = new Map<number, number>()
  for (const t of inMonth(txs, month)) {
    const day = Number(t.occurredOn.slice(8, 10))
    if (t.type === "expense") expenseByDay.set(day, (expenseByDay.get(day) ?? 0) + t.amount)
    else incomeByDay.set(day, (incomeByDay.get(day) ?? 0) + t.amount)
  }
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1
    return {
      day: String(day),
      label: `${m}/${day}`,
      支出: Number((expenseByDay.get(day) ?? 0).toFixed(2)),
      收入: Number((incomeByDay.get(day) ?? 0).toFixed(2)),
    }
  })
}

// Last N months expense vs income totals
export function monthlySeries(txs: TransactionView[], count = 6) {
  const now = new Date()
  const result: { month: string; label: string; 支出: number; 收入: number }[] = []
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    const monthTxs = inMonth(txs, month)
    result.push({
      month,
      label: `${d.getMonth() + 1}月`,
      支出: Number(sumBy(monthTxs, "expense").toFixed(2)),
      收入: Number(sumBy(monthTxs, "income").toFixed(2)),
    })
  }
  return result
}

export function listMonths(txs: TransactionView[]): string[] {
  const set = new Set<string>()
  for (const t of txs) set.add(monthOf(t.occurredOn))
  const now = new Date()
  set.add(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`)
  return Array.from(set).sort((a, b) => b.localeCompare(a))
}
