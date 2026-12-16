import { AdminTickets } from "../src/features/communication/admin/tickets";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AdminFees } from "../src/features/fees/admin/fees";
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    {location.pathname.endsWith("/tickets") ? <AdminTickets /> : <AdminFees screen="fees" />}
  </QueryClientProvider>,
);
