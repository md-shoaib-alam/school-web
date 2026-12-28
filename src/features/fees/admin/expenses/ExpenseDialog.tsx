"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  formatLocalDate,
  parseLocalDate,
} from "@/lib/date";

interface ExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingExpense: any;
  categories: any[];
  onSubmit: (form: {
    categoryId: string;
    amount: string;
    date: string;
    description: string;
    paymentMethod: string;
    referenceNo: string;
    status: string;
  }) => Promise<void>;
  isSaving: boolean;
}

export function ExpenseDialog({
  open,
  onOpenChange,
  editingExpense,
  categories,
  onSubmit,
  isSaving
}: ExpenseDialogProps) {
  const [form, setForm] = useState({
    categoryId: "",
    amount: "",
    date: formatLocalDate(new Date()),
    description: "",
    paymentMethod: "cash",
    referenceNo: "",
    status: "paid"
  });

  const [prevOpen, setPrevOpen] = useState(open);
  const [prevEditingExpense, setPrevEditingExpense] = useState(editingExpense);

  if (open !== prevOpen || editingExpense !== prevEditingExpense) {
    setPrevOpen(open);
    setPrevEditingExpense(editingExpense);
    if (open) {
      setForm(editingExpense ? {
        categoryId: editingExpense.categoryId,
        amount: editingExpense.amount.toString(),
        date: editingExpense.date,
        description: editingExpense.description || "",
        paymentMethod: editingExpense.paymentMethod,
        referenceNo: editingExpense.referenceNo || "",
        status: editingExpense.status
      } : {
        categoryId: categories[0]?.id || "",
        amount: "",
        date: formatLocalDate(new Date()),
        description: "",
        paymentMethod: "cash",
        referenceNo: "",
        status: "paid"
      });
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="text-base font-bold tracking-tight">{editingExpense ? "Edit Expense" : "Add New Expense"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3.5 py-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Category</Label>
              <Select 
                value={form.categoryId} 
                onValueChange={v => setForm({ ...form, categoryId: v })}
              >
                <SelectTrigger className="w-full h-10 rounded-full px-4">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {categories.map((c: any) => (
                    <SelectItem key={c.id} value={c.id} className="rounded-xl">{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Amount (₹)</Label>
              <Input 
                type="number" 
                step="0.01" 
                value={form.amount} 
                onChange={e => setForm({ ...form, amount: e.target.value })}
                className="h-10 rounded-full px-4"
                required 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Date</Label>
              <DatePicker 
                date={parseLocalDate(form.date)}
                onChange={(d) => setForm({ ...form, date: formatLocalDate(d) })}
                className="w-full h-10 rounded-full px-3.5"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Payment Method</Label>
              <Select 
                value={form.paymentMethod} 
                onValueChange={v => setForm({ ...form, paymentMethod: v })}
              >
                <SelectTrigger className="w-full h-10 rounded-full px-4">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="cash" className="rounded-xl">Cash</SelectItem>
                  <SelectItem value="bank_transfer" className="rounded-xl">Bank Transfer</SelectItem>
                  <SelectItem value="cheque" className="rounded-xl">Cheque</SelectItem>
                  <SelectItem value="card" className="rounded-xl">Card</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Description</Label>
            <Input 
              value={form.description} 
              onChange={e => setForm({ ...form, description: e.target.value })} 
              placeholder="e.g. Paid electricity bill for March"
              className="h-10 rounded-full px-4"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Reference No.</Label>
              <Input 
                value={form.referenceNo} 
                onChange={e => setForm({ ...form, referenceNo: e.target.value })} 
                placeholder="Optional"
                className="h-10 rounded-full px-4"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Status</Label>
              <Select 
                value={form.status} 
                onValueChange={v => setForm({ ...form, status: v })}
              >
                <SelectTrigger className="w-full h-10 rounded-full px-4">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="paid" className="rounded-xl">Paid</SelectItem>
                  <SelectItem value="pending" className="rounded-xl">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button type="submit" className="w-full h-10 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground font-semibold" disabled={isSaving}>
              {isSaving ? "Saving..." : (editingExpense ? "Update Expense" : "Add Expense")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
