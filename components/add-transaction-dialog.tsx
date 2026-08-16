"use client"

import type React from "react"

import { useState, useTransition } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { addTransaction } from "@/app/actions/transactions"
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, type TxType } from "@/lib/constants"
import { cn } from "@/lib/utils"

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export function AddTransactionDialog() {
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<TxType>("expense")
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0])
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [date, setDate] = useState(todayStr())
  const [isPending, startTransition] = useTransition()

  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  function reset() {
    setType("expense")
    setCategory(EXPENSE_CATEGORIES[0])
    setAmount("")
    setNote("")
    setDate(todayStr())
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const value = Number.parseFloat(amount)
    if (!Number.isFinite(value) || value <= 0) {
      toast.error("请输入有效的金额")
      return
    }
    startTransition(async () => {
      try {
        await addTransaction({ type, category, amount: value, note, occurredOn: date })
        toast.success("记账成功")
        reset()
        setOpen(false)
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "保存失败")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="lg" className="gap-2" />}>
        <Plus className="size-4" />
        记一笔
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>记一笔</DialogTitle>
          <DialogDescription>记录一笔收入或支出，选择分类并填写金额。</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
            {(["expense", "income"] as TxType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t)
                  setCategory((t === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES)[0])
                }}
                className={cn(
                  "rounded-md py-2 text-sm font-medium transition-colors",
                  type === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t === "expense" ? "支出" : "收入"}
              </button>
            ))}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="amount">金额</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-muted-foreground">
                ¥
              </span>
              <Input
                id="amount"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-8 font-mono text-lg"
                autoFocus
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>分类</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="date">日期</Label>
              <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="note">备注</Label>
              <Input
                id="note"
                placeholder="选填"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={60}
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
  )
}
