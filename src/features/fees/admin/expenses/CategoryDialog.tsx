"use client";

import { useState } from "react";
import { Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription
} from "@/components/ui/dialog";

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (category: { name: string; description: string }) => Promise<void>;
  isCreating: boolean;
}

export function CategoryDialog({
  open,
  onOpenChange,
  onSubmit,
  isCreating
}: CategoryDialogProps) {
  const [form, setForm] = useState({
    name: "",
    description: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
    setForm({ name: "", description: "" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-9 px-3.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-[#E6F4F1]/50 hover:text-[#0D9488] text-xs font-semibold shadow-2xs gap-1.5">
          <Tag className="size-3.5" />
          <span>Categories</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md rounded-3xl p-5 sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="text-base font-bold">Add Expense Category</DialogTitle>
          <DialogDescription className="text-xs">Create a new category to group your expenses.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Category Name</Label>
            <Input 
              value={form.name} 
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Utilities, Stationery"
              className="h-10 rounded-full px-4" 
              required 
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Description <span className="normal-case font-normal">(optional)</span></Label>
            <Input 
              value={form.description} 
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Optional description"
              className="h-10 rounded-full px-4"
            />
          </div>
          <Button type="submit" className="w-full h-10 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold" disabled={isCreating}>
            {isCreating ? "Adding..." : "Add Category"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
