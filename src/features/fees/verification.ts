import { API_BASE, apiFetch } from "@/lib/api";
import { toast } from "sonner";

type DocumentRequest = {studentId:string; receiptNumber?:string; feeId?:string};

async function requestFeePdf(input:DocumentRequest, attempt=0): Promise<string> {
  const res = await apiFetch("/api/fee-documents", {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(input),
  });
  if (res.status===202 && attempt<10) {
    await new Promise(resolve=>setTimeout(resolve,2000));
    return requestFeePdf(input,attempt+1);
  }
  if (!res.ok) throw new Error("Document unavailable");
  const {pdfPath} = await res.json();
  if (typeof pdfPath !== "string" || !pdfPath.startsWith("/public/")) throw new Error("Invalid document link");
  return API_BASE.replace(/\/$/,"")+pdfPath;
}

export async function loadFeePdf(input: DocumentRequest) {
  const message = toast.loading(input.receiptNumber ? "Preparing receipt…" : "Preparing invoice…");
  try {
    const url = await requestFeePdf(input);
    const response = await fetch(url, { credentials: "omit", cache: "no-store" });
    if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf")) {
      throw new Error("PDF unavailable");
    }
    return await response.blob();
  } finally {
    toast.dismiss(message);
  }
}
