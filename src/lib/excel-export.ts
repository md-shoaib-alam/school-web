import { toast } from "sonner";
import { apiFetch } from "./api";

async function save(res: Response, filename: string) {
  if (!res.ok || !res.headers.get("content-type")?.includes("spreadsheetml")) {
    throw new Error("Excel export unavailable");
  }
  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export async function downloadReport(id: string, filename = "export.xlsx") {
  if (!/^[a-f0-9-]{36}$/.test(id)) throw new Error("Invalid export ID");
  const res = await apiFetch("/api/exports/jobs/" + id, { cache: "no-store" });
  if (res.status === 202) return false;
  await save(res, filename);
  return true;
}

export async function exportExcel(path: string, options: RequestInit, filename: string) {
  const res = await apiFetch(path + (path.includes("?") ? "&" : "?") + "background=1", options);
  if (res.status !== 202) {
    await save(res, filename);
    return true;
  }
  const { jobId } = await res.json();
  const message = toast.loading("Preparing Excel file… You can keep working.");
  try {
    for (let i = 0; i < 10; i++) {
      await new Promise(resolve => setTimeout(resolve, Math.min(5000, 1000 + i * 500)));
      if (await downloadReport(jobId, filename)) return true;
    }
    toast.info("Your export is still running. Open the notification when it’s ready.");
    return false;
  } finally {
    toast.dismiss(message);
  }
}
