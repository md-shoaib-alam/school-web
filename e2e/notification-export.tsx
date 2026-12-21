import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import { NotificationBell } from "@/components/layout/notification-bell";
import { exportExcel } from "@/lib/excel-export";

createRoot(document.getElementById("root")!).render(<>
  <NotificationBell />
  <button onClick={() => exportExcel("/api/exports?type=expenses", {}, "expenses.xlsx")}>Export</button>
  <Toaster />
</>);
