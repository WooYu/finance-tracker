import { getTransactions } from "@/app/actions/transactions"
import { getBudgets } from "@/app/actions/budgets"
import { currentMonth } from "@/lib/constants"
import { Dashboard } from "@/components/dashboard"

export const dynamic = "force-dynamic"

export default async function Page() {
  const month = currentMonth()
  const [transactions, budgets] = await Promise.all([getTransactions(), getBudgets(month)])

  return <Dashboard transactions={transactions} budgets={budgets} currentMonthValue={month} />
}
