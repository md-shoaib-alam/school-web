import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SchoolOperations from "../src/features/fees/admin/fees/operations/SchoolOperations";
import { FamilyBilling } from "../src/features/fees/parent/fees/FamilyBilling";
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    <SchoolOperations view="collection" />
    <SchoolOperations view="cash" />
    <SchoolOperations view="refunds" />
    <SchoolOperations view="transport" />
    <SchoolOperations view="rides" />
    <FamilyBilling name="Pupil" studentId="child" />
  </QueryClientProvider>,
);
