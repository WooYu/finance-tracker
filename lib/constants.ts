export type TxType = "expense" | "income"

export const EXPENSE_CATEGORIES = [
  "餐饮",
  "交通",
  "购物",
  "娱乐",
  "居住",
  "医疗",
  "教育",
  "通讯",
  "旅行",
  "其他",
] as const

export const INCOME_CATEGORIES = ["工资", "兼职", "投资", "红包", "退款", "其他"] as const

// Stable color per category (uses chart tokens for cohesion)
export const CATEGORY_COLORS: Record<string, string> = {
  餐饮: "var(--chart-4)",
  交通: "var(--chart-2)",
  购物: "var(--chart-5)",
  娱乐: "var(--chart-3)",
  居住: "var(--chart-1)",
  医疗: "var(--expense)",
  教育: "var(--chart-2)",
  通讯: "var(--chart-3)",
  旅行: "var(--chart-5)",
  工资: "var(--income)",
  兼职: "var(--chart-2)",
  投资: "var(--chart-3)",
  红包: "var(--chart-5)",
  退款: "var(--chart-1)",
  其他: "var(--muted-foreground)",
}

export function categoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? "var(--muted-foreground)"
}

export function formatCNY(value: number): string {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatAmount(value: number): string {
  return new Intl.NumberFormat("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function currentMonth(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
}
