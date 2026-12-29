"use client";

import { useEffect, useState } from "react";
import { MapPin, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";
import { toast } from "sonner";
import type { Ride } from "./ride";

export function BusSharing({ rides }: { rides: Ride[] }) {
  const [route, setRoute] = useState("");
  const [selectedRoute, setSelectedRoute] = useState("");
  const uniqueRoutes = [...new Map(rides.map((r) => [r.routeId, r])).values()];
  const activeRoute = uniqueRoutes.find((r) => r.routeId === route);

  useEffect(() => {
    if (!route) return;
    let stopped = false;
    let last = 0;
    const update = () =>
      navigator.geolocation.getCurrentPosition(
        (p) => {
          if (stopped || Date.now() - last < 10000) return;
          last = Date.now();
          api
            .post("/school-operations", {
              kind: "position",
              routeId: route,
              point: { lat: p.coords.latitude, lng: p.coords.longitude },
            })
            .catch(() => {
              toast.error("Location update failed");
              setRoute("");
            });
        },
        () => {
          if (!stopped) {
            toast.error("Location unavailable");
            setRoute("");
          }
        },
        { maximumAge: 5000, timeout: 15000, enableHighAccuracy: true },
      );
    update();
    const timer = setInterval(update, 30000);
    return () => {
      stopped = true;
      clearInterval(timer);
      void api.post("/school-operations", { kind: "position", routeId: route, point: null }).catch(() => {});
    };
  }, [route]);

  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-4 sm:p-5 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
            <MapPin className="size-4" aria-hidden="true" />
          </span>
          <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">Live bus position</h2>
        </div>
        {route && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <Radio className="size-3 animate-pulse" aria-hidden="true" />
            Sharing live
          </span>
        )}
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        Only share from a device on the bus. Linked families can see this device’s position. Keep this panel
        open. Positions expire after 90 seconds.
      </p>
      {route ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3">
          <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
            Broadcasting GPS for{" "}
            <strong className="font-semibold">
              {activeRoute ? `${activeRoute.route} ${activeRoute.vehicle}`.trim() : "selected route"}
            </strong>
          </p>
          <Button
            variant="destructive"
            className="h-10 sm:h-9 w-full sm:w-auto rounded-full px-4 text-xs font-semibold shrink-0"
            onClick={() => setRoute("")}
          >
            Stop sharing location
          </Button>
        </div>
      ) : (
        <form
          className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1"
          onSubmit={(e) => {
            e.preventDefault();
            if (!selectedRoute) return toast.error("Please select a bus route");
            if (!navigator.geolocation) return toast.error("GPS unavailable");
            setRoute(selectedRoute);
          }}
        >
          <Select value={selectedRoute} onValueChange={setSelectedRoute}>
            <SelectTrigger
              aria-label="Bus route"
              className="h-10 sm:h-9 w-full sm:w-auto sm:min-w-[240px] min-w-0 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs sm:text-sm shadow-2xs"
            >
              <SelectValue placeholder="Select bus route" />
            </SelectTrigger>
            <SelectContent className="rounded-xl p-1 border-slate-200/90 dark:border-zinc-800 shadow-lg">
              {uniqueRoutes.map((r) => (
                <SelectItem
                  key={r.routeId}
                  value={r.routeId}
                  className="rounded-lg px-3 py-2 text-xs sm:text-sm"
                >
                  {r.route} {r.vehicle}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="submit"
            className="h-10 sm:h-9 w-full sm:w-auto rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-4 text-xs font-semibold shrink-0 cursor-pointer"
          >
            Share this device’s location
          </Button>
        </form>
      )}
    </section>
  );
}
