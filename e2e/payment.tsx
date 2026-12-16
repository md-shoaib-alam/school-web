import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MakePaymentTab } from "../src/features/fees/admin/fees/payment/MakePaymentTab";

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MakePaymentTab canCreate={!location.search.includes("readonly")} />
  </QueryClientProvider>
);
