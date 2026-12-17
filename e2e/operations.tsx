import { FeeSummary } from "../src/features/fees/parent/fees/FeeSummary";
import { DocumentPreview } from "../src/features/fees/admin/fees/receipts/DocumentPreview";
import { Toaster } from "sonner";
import ParentTransport from "../src/features/transport/ParentTransport";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SchoolOperations from "../src/features/fees/admin/fees/operations/SchoolOperations";
import { FeeTable } from "../src/features/fees/parent/fees/FeeTable";
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    <Toaster />
    {!location.search ? <>
    <DocumentPreview receipt={{ studentId: "child", receiptNumber: "R1" }} />
    <SchoolOperations view="collection" />
    <SchoolOperations view="cash" />
    <SchoolOperations view="refunds" />
    <SchoolOperations view="transport" />
    <SchoolOperations view="rides" />
    </> : <>
    <ParentTransport />
    <FeeSummary total={597.5} paid={392} pending={80} overdue={125.5} />
    <FeeTable studentId="child" fees={[
      { id:"due", studentId:"child", studentName:"Pupil", type:"Tuition", amount:50, paidAmount:25, status:"partially_paid", dueDate:"2026-01-01" },
      { id:"paid", studentId:"child", studentName:"Pupil", type:"Bus", amount:25, paidAmount:25, status:"paid", receiptNumber:"R1", dueDate:"2026-01-01" },
    ]} />
    </>}
  </QueryClientProvider>,
);
