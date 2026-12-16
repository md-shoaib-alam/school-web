import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AdminAiChat } from "../src/features/ai/admin/ai-chat";
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    <AdminAiChat />
  </QueryClientProvider>,
);
