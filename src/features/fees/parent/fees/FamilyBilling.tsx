"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";

import { requestFeePdf } from "../../verification";
import { toast } from "sonner";

type Receipt = {number:string; date:string; amount:number; status:string};
type Position = { lat: number; lng: number; time: number };
type Family = {
  admissionNo?: string;
  rollNumber?: string;
  school: string;
  mode: string;
  receipts: Receipt[];
  items: { id: string; url: string | null; type: string; balance: number }[];
  rides: { id: string; route: string; vehicle: string; last: string; position: Position | null }[];
};

async function download(receipt:Receipt, studentId:string) {
  try {
    const url = await requestFeePdf({studentId,receiptNumber:receipt.number});
    const res = await fetch(url, {credentials:"omit", cache:"no-store"});
    if (!res.ok || !res.headers.get("content-type")?.includes("application/pdf")) throw new Error();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await res.blob());
    a.download = receipt.number + ".pdf";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch {
    toast.error("Could not download the receipt. Please retry.");
  }
}

export function FamilyBilling({ studentId }: { studentId: string; name: string }) {
  const { data, isError, refetch } = useQuery<Family>({
    queryKey: ["family-billing", studentId],
    queryFn: () => api.get("/family-billing", { params: { studentId } }),
    refetchInterval: 30000,
    retry: false,
  });
  if (isError) return <button onClick={() => refetch()}>Payment options unavailable. Retry</button>;
  if (!data) return null;
  return (
    <div className="rounded-xl border bg-background p-4 text-sm space-y-3">
      <h3 className="font-semibold">Payment options</h3>
      {data.items.length === 0 ? (
        <p>No outstanding charges</p>
      ) : data.mode === "offline" ? (
        <p>Pay at the school office.</p>
      ) : (
        <>
          <p>Verify the school and amount before paying. The office will confirm your payment.</p>
          {data.items.map((f) => (
            <p key={f.id}>
              {f.type} · ₹{Number(f.balance).toFixed(2)}{" "}
              {f.url ? (
                <a className="text-teal-700 underline" rel="noreferrer" href={f.url}>
                  Pay via {data.mode === "upi" ? "UPI" : "Razorpay"}
                </a>
              ) : (
                "Contact the school for a link"
              )}
            </p>
          ))}
        </>
      )}
      <details>
        <summary className="cursor-pointer font-medium">Recent receipt PDFs ({data.receipts.length})</summary>
        {data.receipts.map((r) => (
          <div key={r.number} className="flex flex-wrap items-center gap-2 py-2 border-b">
            {r.date} · ₹{r.amount} · {r.status}
            <Button variant="outline" size="sm" onClick={() => download(r, studentId)}>
              Download {r.number}
            </Button>
          </div>
        ))}
      </details>
      {data.rides.map((r) => (
        <div key={r.id} className="border-t pt-3">
          <strong>
            {r.route} · {r.vehicle}
          </strong>{" "}
          · {r.last ?? "No trip recorded"}
          {r.position ? (
            <a
              className="block text-teal-700 underline"
              target="_blank"
              rel="noreferrer"
              href={"https://maps.google.com/?q=" + r.position.lat + "," + r.position.lng}
            >
              View position from {new Date(r.position.time).toLocaleTimeString()}
            </a>
          ) : (
            <p>Bus location unavailable</p>
          )}
        </div>
      ))}
    </div>
  );
}
