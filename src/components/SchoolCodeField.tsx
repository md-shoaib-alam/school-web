"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";

export function SchoolCodeField({value,onChange,label}:{
  value:string; onChange:(value:string)=>void; label:string;
}) {
  const tenant = useAppStore(s => s.currentTenantId);
  const [code,setCode] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setCode(value), 300);
    return () => clearTimeout(timer);
  },[value]);
  const {data,isError} = useQuery({
    queryKey:["school-code",tenant,code],
    enabled:!!tenant && code === value,
    queryFn:()=>api.get<{available:boolean;suggestions:string[]}>("/school-code-availability",{params:{code}}),
    retry:false,
  });
  const taken = code === value && !!code && data?.available === false;
  return (
    <div className="space-y-2">
      <label className="grid gap-1.5 text-sm font-medium">
        {label}
        <Input className="h-10 rounded-full px-3.5" placeholder="GIS" required maxLength={24}
          autoCapitalize="characters" spellCheck={false} value={value} aria-invalid={taken}
          onChange={e=>onChange(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,""))}/>
      </label>
      <p className="text-xs text-muted-foreground">Shared by student IDs, admissions, invoices and receipts. Earlier codes stay reserved.</p>
      <div aria-live="polite" className="text-xs">
        {code !== value ? "Checking…" : isError ? "Availability will be checked on save." :
          taken ? <span className="text-destructive">Code unavailable. Choose another.</span> :
          data?.available ? <span className="text-teal-700 dark:text-teal-300">Available to your school</span> : null}
        {code === value && (!code || taken) && !!data?.suggestions?.length &&
          <div className="mt-2 flex flex-wrap items-center gap-2">Suggestions
            {data.suggestions.map(item=><button type="button" key={item} onClick={()=>onChange(item)}
              className="rounded-full border px-3 py-1 font-mono">{item}</button>)}
          </div>}
      </div>
    </div>
  );
}
