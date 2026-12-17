import { CheckPaymentsTab } from "../src/features/fees/admin/fees/payment/CheckPaymentsTab";
import { CheckReceiptTab } from "../src/features/fees/admin/fees/receipts/CheckReceiptTab";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MakePaymentTab } from "../src/features/fees/admin/fees/payment/MakePaymentTab";

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {location.pathname === "/check-payments" ? <CheckPaymentsTab /> :
      location.pathname === "/check-receipt" ? <CheckReceiptTab canEdit canDelete /> :
      <MakePaymentTab canCreate={!location.search.includes("readonly")} />}
  </QueryClientProvider>
);
