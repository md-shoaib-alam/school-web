import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";

type Ride = {
  id: string;
  name: string;
  route: string;
  vehicle: string | null;
  last: string | null;
  position: { lat: number; lng: number; time: number } | null;
};

export function useFamilyTransport(live = false) {
  const { currentUser, currentTenantId } = useAppStore();
  return useQuery<Ride[]>({
    queryKey: ["family-transport", currentTenantId, currentUser?.id],
    enabled: currentUser?.role === "parent",
    queryFn: () => api.get("/family-transport"),
    staleTime: live ? 0 : 60000,
    refetchInterval: live ? 30000 : false,
  });
}
