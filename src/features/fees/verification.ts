import { API_BASE, apiFetch } from "@/lib/api";
import { toast } from "sonner";

type DocumentRequest = {studentId:string; receiptNumber?:string; feeId?:string};

export async function requestFeePdf(input:DocumentRequest, attempt=0): Promise<string> {
  const res = await apiFetch("/api/fee-documents", {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(input),
  });
  if (res.status===202 && attempt<10) {
    if (!attempt) toast.info("Your PDF is being prepared in the background.");
    await new Promise(resolve=>setTimeout(resolve,2000));
    return requestFeePdf(input,attempt+1);
  }
  if (!res.ok) throw new Error("Document unavailable");
  const {pdfPath} = await res.json();
  if (typeof pdfPath !== "string" || !pdfPath.startsWith("/public/")) throw new Error("Invalid document link");
  return API_BASE.replace(/\/$/,"")+pdfPath;
}

// Open synchronously during the click so mobile browsers allow the new tab.
export async function openFeePdf(input:DocumentRequest) {
  const tab = window.open("about:blank","_blank");
  if (!tab) {
    toast.error("Allow pop-ups to open fee documents.");
    return;
  }
  tab.opener = null;
  tab.document.title = "Preparing PDF";
  tab.document.body.textContent = "Preparing your fee document…";
  try {
    const url = await requestFeePdf(input);
    if (!tab.closed) tab.location.replace(new URL(url, window.location.origin).href);
  } catch {
    tab.close();
    toast.error("Unable to open the PDF. Please try again.");
  }
}
