"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Map as MapIcon, Truck, Bus, Pencil, Eye, Plus, Users, MapPin, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatVehicleType } from "./TransportDialogs";

interface RoutesAndVehiclesViewProps {
  loadingRoutes: boolean;
  routes: any[];
  onAddRoute: () => void;
  vehicles: any[];
  onAddVehicle: () => void;
  onEditRoute: (route: any) => void;
  onEditVehicle: (vehicle: any) => void;
  onViewStudents?: (routeId: string) => void;
}

function parseStops(rawStops: any): any[] {
  try {
    return typeof rawStops === "string" ? JSON.parse(rawStops) : rawStops || [];
  } catch {
    return [];
  }
}

export function RoutesAndVehiclesView({
  loadingRoutes,
  routes,
  onAddRoute,
  vehicles,
  onAddVehicle,
  onEditRoute,
  onEditVehicle,
  onViewStudents,
}: RoutesAndVehiclesViewProps) {
  const router = useRouter();
  const { slug } = useParams();

  const getRouteFeeDisplay = (r: any) => {
    const stops = parseStops(r.stops);
    if (stops.length === 0) return "No stops";
    const fees = stops.map((s: any) => Number(s.fee || 0));
    const min = Math.min(...fees);
    const max = Math.max(...fees);
    if (min === max) return `₹${min.toLocaleString()}`;
    return `₹${min.toLocaleString()} – ₹${max.toLocaleString()}`;
  };

  const totalStudents = routes.reduce((sum, r) => sum + (r.students?.length || 0), 0);
  const activeVehicles = vehicles.filter((v) => v.status === "active").length;
  const totalCapacity = vehicles.reduce((sum, v) => sum + Number(v.capacity || 0), 0);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <Card className="rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs py-0">
          <CardContent className="p-3.5 sm:p-4 flex items-center gap-3">
            <div className="size-9 sm:size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
              <MapIcon className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Active Routes</p>
              <p className="text-base sm:text-xl font-bold text-foreground tabular-nums">{routes.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs py-0">
          <CardContent className="p-3.5 sm:p-4 flex items-center gap-3">
            <div className="size-9 sm:size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
              <Truck className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Active Vehicles</p>
              <p className="text-base sm:text-xl font-bold text-foreground tabular-nums">
                {activeVehicles}
                <span className="text-xs font-normal text-muted-foreground">/{vehicles.length}</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs py-0">
          <CardContent className="p-3.5 sm:p-4 flex items-center gap-3">
            <div className="size-9 sm:size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
              <Users className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Assigned Students</p>
              <p className="text-base sm:text-xl font-bold text-foreground tabular-nums">{totalStudents}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs py-0">
          <CardContent className="p-3.5 sm:p-4 flex items-center gap-3">
            <div className="size-9 sm:size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
              <Bus className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Fleet Capacity</p>
              <p className="text-base sm:text-xl font-bold text-foreground tabular-nums">{totalCapacity} seats</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-5 items-stretch">
        {/* Transport Routes Card */}
        <Card className="xl:col-span-2 min-w-0 rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden py-0 gap-0">
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-zinc-800">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-9 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
                <MapIcon className="size-4" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-sm sm:text-base font-semibold truncate">Transport Routes</CardTitle>
                <CardDescription className="text-xs truncate">All active school bus routes and fees</CardDescription>
              </div>
            </div>
            <Button
              size="sm"
              className="h-9 rounded-full px-3.5 sm:px-4 text-xs font-semibold bg-brand hover:bg-brand/90 text-white shadow-2xs shrink-0 cursor-pointer"
              onClick={onAddRoute}
            >
              <Plus className="size-3.5 mr-1" />
              Add Route
            </Button>
          </CardHeader>

          <CardContent className="p-0">
            {loadingRoutes ? (
              <div className="p-4 sm:p-6 space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-xl" />
                ))}
              </div>
            ) : routes.length === 0 ? (
              <div className="py-12 px-4 text-center text-muted-foreground">
                <MapIcon className="size-10 mx-auto mb-2.5 opacity-25" />
                <p className="text-sm font-medium text-foreground">No routes defined yet</p>
                <p className="text-xs mt-1">Create a route to assign vehicles, stops, and student fees.</p>
              </div>
            ) : (
              <>
                {/* Mobile Card List (< sm) */}
                <div className="sm:hidden divide-y divide-slate-100 dark:divide-zinc-800/80">
                  {routes.map((r: any) => {
                    const stops = parseStops(r.stops);
                    const studentCount = r.students?.length || 0;
                    return (
                      <div key={r.id} className="p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/${slug}/transport-fee/${encodeURIComponent(r.name)}`}
                              className="font-semibold text-sm text-foreground hover:text-brand transition-colors truncate block"
                            >
                              {r.name}
                            </Link>
                            <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                              <span className="inline-flex items-center gap-1">
                                <Bus className="size-3 text-brand" />
                                {r.vehicle?.number || "No vehicle"}
                              </span>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="size-3" />
                                {stops.length} {stops.length === 1 ? "stop" : "stops"}
                              </span>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-brand dark:text-blue-300 tabular-nums shrink-0">
                            {getRouteFeeDisplay(r)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onViewStudents?.(r.id)}
                            className="focus:outline-none cursor-pointer"
                          >
                            <Badge
                              variant="outline"
                              className="rounded-full bg-brand/10 dark:bg-brand/20 border-brand/20 text-brand dark:text-blue-300 text-[11px] font-semibold px-2.5 py-0.5"
                            >
                              {studentCount} {studentCount === 1 ? "Student" : "Students"}
                            </Badge>
                          </button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                type="button"
                                aria-label={`Actions for ${r.name}`}
                                className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                              >
                                <MoreVertical className="size-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-44 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg"
                            >
                              <DropdownMenuItem
                                onClick={() => router.push(`/${slug}/transport-fee/${encodeURIComponent(r.name)}`)}
                                className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                              >
                                <Eye className="size-4 text-brand dark:text-blue-400" />
                                View Details
                              </DropdownMenuItem>
                              {onViewStudents && (
                                <DropdownMenuItem
                                  onClick={() => onViewStudents(r.id)}
                                  className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                                >
                                  <Users className="size-4 text-brand dark:text-blue-400" />
                                  View Students
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                onClick={() => onEditRoute(r)}
                                className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                              >
                                <Pencil className="size-4 text-muted-foreground" />
                                Edit Route
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table (>= sm) */}
                <div className="hidden sm:block overflow-x-auto no-scrollbar">
                  <Table>
                    <TableHeader className="bg-transparent">
                      <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                        <TableHead className="h-12 pl-6 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Route Name</TableHead>
                        <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Vehicle</TableHead>
                        <TableHead className="hidden md:table-cell h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Fee Range</TableHead>
                        <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Students</TableHead>
                        <TableHead className="h-12 pr-6 w-24 text-right text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {routes.map((r: any) => {
                        const stops = parseStops(r.stops);
                        const studentCount = r.students?.length || 0;
                        return (
                          <TableRow key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 border-slate-100 dark:border-zinc-800/80 transition-colors">
                            <TableCell className="pl-6 py-3.5">
                              <Link
                                href={`/${slug}/transport-fee/${encodeURIComponent(r.name)}`}
                                className="font-semibold text-sm text-foreground hover:text-brand dark:hover:text-blue-300 transition-colors cursor-pointer block"
                              >
                                {r.name}
                              </Link>
                              <span className="text-[11px] text-muted-foreground">
                                {stops.length} {stops.length === 1 ? "stop" : "stops"}
                              </span>
                            </TableCell>
                            <TableCell className="py-3.5">
                              {r.vehicle?.number ? (
                                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                                  <Bus className="size-3.5 text-brand shrink-0" />
                                  {r.vehicle.number}
                                </span>
                              ) : (
                                <span className="text-xs text-muted-foreground italic">Not Assigned</span>
                              )}
                            </TableCell>
                            <TableCell className="hidden md:table-cell py-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-300 tabular-nums">
                              {getRouteFeeDisplay(r)}
                            </TableCell>
                            <TableCell className="py-3.5">
                              <button
                                type="button"
                                onClick={() => onViewStudents?.(r.id)}
                                className="focus:outline-none block cursor-pointer"
                                title="Click to view assigned students"
                              >
                                <Badge
                                  variant="outline"
                                  className="rounded-full bg-brand/10 border-brand/20 text-brand hover:bg-brand/15 dark:bg-brand/20 dark:border-blue-500/40 dark:text-blue-300 dark:hover:bg-brand/30 transition-colors font-semibold text-xs px-2.5 py-0.5"
                                >
                                  {studentCount} {studentCount === 1 ? "Student" : "Students"}
                                </Badge>
                              </button>
                            </TableCell>
                            <TableCell className="pr-6 py-3.5 text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <button
                                    type="button"
                                    aria-label={`Actions for ${r.name}`}
                                    className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                                  >
                                    <MoreVertical className="size-4" />
                                  </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                  align="end"
                                  className="w-44 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg"
                                >
                                  <DropdownMenuItem
                                    onClick={() => router.push(`/${slug}/transport-fee/${encodeURIComponent(r.name)}`)}
                                    className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                                  >
                                    <Eye className="size-4 text-brand dark:text-blue-400" />
                                    View Details
                                  </DropdownMenuItem>
                                  {onViewStudents && (
                                    <DropdownMenuItem
                                      onClick={() => onViewStudents(r.id)}
                                      className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                                    >
                                      <Users className="size-4 text-brand dark:text-blue-400" />
                                      View Students
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuItem
                                    onClick={() => onEditRoute(r)}
                                    className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                                  >
                                    <Pencil className="size-4 text-muted-foreground" />
                                    Edit Route
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Vehicles Card */}
        <Card className="min-w-0 rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden py-0 gap-0">
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 px-4 py-3.5 sm:px-5 sm:py-4 border-b border-slate-100 dark:border-zinc-800">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-9 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
                <Truck className="size-4" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-sm sm:text-base font-semibold truncate">Vehicles</CardTitle>
                <CardDescription className="text-xs truncate">Fleet status</CardDescription>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="h-9 rounded-full px-3.5 text-xs font-semibold border-slate-200 dark:border-zinc-700 shadow-2xs shrink-0 cursor-pointer"
              onClick={onAddVehicle}
            >
              <Plus className="size-3.5 mr-1" />
              Add
            </Button>
          </CardHeader>

          <CardContent className="p-3.5 sm:p-4 space-y-2.5">
            {vehicles.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground">
                <Bus className="size-9 mx-auto mb-2 opacity-25" />
                <p className="text-xs">No vehicles registered</p>
              </div>
            ) : (
              vehicles.map((v: any) => {
                const isActive = v.status === "active";
                return (
                  <div
                    key={v.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/40 dark:bg-zinc-900/60 hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors min-w-0"
                  >
                    <div className="size-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <Bus className="size-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{v.number}</p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {formatVehicleType(v.type)} · Cap: {v.capacity}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge
                        variant="outline"
                        className={`rounded-full border-0 text-[11px] font-semibold capitalize px-2.5 py-0.5 inline-flex items-center gap-1.5 ${
                          isActive
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        <span className={`size-1.5 rounded-full shrink-0 ${isActive ? "bg-emerald-500" : "bg-rose-500"}`} />
                        {v.status}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={`Actions for ${v.number}`}
                            className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-200/70 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                          >
                            <MoreVertical className="size-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-40 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg"
                        >
                          <DropdownMenuItem
                            onClick={() => onEditVehicle(v)}
                            className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                          >
                            <Pencil className="size-4 text-brand dark:text-blue-400" />
                            Edit Vehicle
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
