"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { formatLocalDate } from "@/lib/date";
import { parseISO } from "date-fns";
import { useState } from "react";

export const formatVehicleType = (type: string) => {
  if (!type) return "";
  const mapping: Record<string, string> = {
    bus: "Bus",
    mini_bus: "Mini Bus",
    van: "Van",
    traveler: "Force Traveler",
    magic: "Tata Magic",
    auto: "Auto Rickshaw",
    car: "Car / Cab"
  };
  return mapping[type.toLowerCase()] || type.charAt(0).toUpperCase() + type.slice(1);
};

interface TransportDialogsProps {
  assignOpen: boolean;
  onAssignOpenChange: (open: boolean) => void;
  assignmentData: any;
  setAssignmentData: (v: any) => void;
  classes: any[];
  students: any[];
  loadingStudents: boolean;
  routes: any[];
  onAssignSubmit: () => void;
  assigning: boolean;
  isEditingAssignment?: boolean;

  routeOpen: boolean;
  onRouteOpenChange: (open: boolean) => void;
  routeData: any;
  setRouteData: (v: any) => void;
  vehicles: any[];
  onRouteSubmit: () => void;
  addingRoute: boolean;
  isEditingRoute?: boolean;

  vehicleOpen: boolean;
  onVehicleOpenChange: (open: boolean) => void;
  vehicleData: any;
  setVehicleData: (v: any) => void;
  onVehicleSubmit: () => void;
  registeringVehicle: boolean;
  isEditingVehicle?: boolean;
}

export function TransportDialogs({
  assignOpen, onAssignOpenChange, assignmentData, setAssignmentData, classes, students, loadingStudents, routes, onAssignSubmit, assigning, isEditingAssignment = false,
  routeOpen, onRouteOpenChange, routeData, setRouteData, vehicles, onRouteSubmit, addingRoute, isEditingRoute = false,
  vehicleOpen, onVehicleOpenChange, vehicleData, setVehicleData, onVehicleSubmit, registeringVehicle, isEditingVehicle = false,
}: TransportDialogsProps) {
  const [showCustomPickup, setShowCustomPickup] = useState(false);
  const [customPickupName, setCustomPickupName] = useState("");
  const [customPickupFee, setCustomPickupFee] = useState("");

  const selectedRoute = routes.find((r: any) => r.id === assignmentData.routeId);
  const storedStops = selectedRoute ? (() => {
    try {
      return typeof selectedRoute.stops === "string" ? JSON.parse(selectedRoute.stops) : (selectedRoute.stops || []);
    } catch (e) {
      return [];
    }
  })() : [];

  const routeStops = Array.isArray(storedStops) ? storedStops.map(stop =>
    typeof stop === "string" ? {name:stop,fee:selectedRoute.fee} : stop) : [];
  const validFare = (value: string) => /^\d+(?:\.\d{1,2})?$/.test(value);
  return (
    <>
      {/* Assign Student Dialog */}
      <Dialog open={assignOpen} onOpenChange={onAssignOpenChange}>
        <DialogContent className="sm:max-w-md rounded-3xl p-5 sm:p-6 gap-4">
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="text-base font-bold">
              {isEditingAssignment ? "Edit Transport Assignment" : "Assign Transport Route"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Select a student and a transport route to begin service.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3.5 py-1">
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Select Class *</Label>
              <Select value={assignmentData.classId} onValueChange={v => setAssignmentData((prev: any) => ({...prev, classId: v, studentId: ''}))} disabled={isEditingAssignment}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"><SelectValue placeholder="Select class first..." /></SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {classes.map((c: any) => <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs sm:text-sm">{c.name}-{c.section}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Select Student *</Label>
              <Select value={assignmentData.studentId} onValueChange={v => setAssignmentData((prev: any) => ({...prev, studentId: v}))} disabled={!assignmentData.classId || loadingStudents || isEditingAssignment}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"><SelectValue placeholder={loadingStudents ? "Loading students…" : assignmentData.classId ? "Select student..." : "Pick a class first"} /></SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {students.reduce((acc: React.ReactNode[], s: any) => {
                    if (!assignmentData.classId || s.classId === assignmentData.classId) {
                      acc.push(<SelectItem key={s.id} value={s.id} className="rounded-xl text-xs sm:text-sm">{s.user?.name || s.name}</SelectItem>);
                    }
                    return acc;
                  }, [])}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Select Route *</Label>
              <Select value={assignmentData.routeId} onValueChange={v => setAssignmentData((prev: any) => ({...prev, routeId: v, pickupPoint: '', newPickupPointFee: undefined}))}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"><SelectValue placeholder="Select route..." /></SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {routes.map((r: any) => <SelectItem key={r.id} value={r.id} className="rounded-xl text-xs sm:text-sm">{r.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {assignmentData.routeId && (
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Select Pickup Point *</Label>
                {!showCustomPickup ? (
                  <Select
                    value={assignmentData.pickupPoint || "__default__"}
                    onValueChange={(v) => {
                      if (v === "__new__") {
                        setShowCustomPickup(true);
                        setAssignmentData((prev: any) => ({ ...prev, pickupPoint: "" }));
                      } else {
                        setAssignmentData((prev: any) => ({ ...prev, pickupPoint: v === "__default__" ? "" : v, newPickupPointFee:undefined }));
                      }
                    }}
                  >
                    <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm">
                      <SelectValue placeholder="Choose pickup point..." />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl">
                      <SelectItem value="__default__" className="rounded-xl text-xs sm:text-sm">Default route (₹{selectedRoute?.fee ?? 0})</SelectItem>
                      {routeStops.map((stop: any, idx: number) => (
                        <SelectItem key={idx} value={stop.name} className="rounded-xl text-xs sm:text-sm">
                          {stop.name} (₹{stop.fee})
                        </SelectItem>
                      ))}
                      <SelectItem value="__new__" className="rounded-xl text-xs sm:text-sm text-brand font-semibold focus:text-brand">
                        + Create New Pickup Point...
                      </SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="space-y-3 p-3.5 rounded-2xl border bg-muted/50">
                    <div className="grid gap-1.5">
                      <Label className="text-xs font-semibold">New Pickup Point Name *</Label>
                      <Input
                        placeholder="e.g. Sector 5 Crossing"
                        className="h-10 rounded-full px-4 text-xs sm:text-sm"
                        value={customPickupName}
                        onChange={(e) => {
                          setCustomPickupName(e.target.value);
                          setAssignmentData((prev: any) => ({ ...prev, pickupPoint: e.target.value }));
                        }}
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <Label className="text-xs font-semibold">Pickup Fee (₹) *</Label>
                      <Input
                        type="number"
                        placeholder="Enter pickup fee"
                        className="h-10 rounded-full px-4 text-xs sm:text-sm"
                        value={customPickupFee}
                        onChange={(e) => {
                          setCustomPickupFee(e.target.value);
                          setAssignmentData((prev: any) => ({ ...prev, newPickupPointFee: Number(e.target.value) }));
                        }}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="link"
                      className="text-xs p-0 h-auto text-brand"
                      onClick={() => {
                        setShowCustomPickup(false);
                        setCustomPickupName("");
                        setCustomPickupFee("");
                        setAssignmentData((prev: any) => {
                          const { newPickupPointFee, ...rest } = prev;
                          return { ...rest, pickupPoint: "" };
                        });
                      }}
                    >
                      Select existing pickup point
                    </Button>
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Start Date</Label>
              <DatePicker 
                date={assignmentData.startDate ? parseISO(assignmentData.startDate) : undefined} 
                onChange={(d) => setAssignmentData((prev: any) => ({...prev, startDate: d ? formatLocalDate(d) : ''}))}
                className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"
              />
            </div>
          </div>
          <DialogFooter className="flex-row gap-2 sm:justify-end pt-1">
            <Button
              variant="outline"
              onClick={() => onAssignOpenChange(false)}
              className="flex-1 sm:flex-none h-10 rounded-full px-5 text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              className="flex-1 sm:flex-none h-10 rounded-full bg-brand hover:bg-brand/90 text-white px-5 text-xs font-semibold"
              onClick={onAssignSubmit}
              disabled={assigning || !assignmentData.studentId || !assignmentData.routeId || !assignmentData.startDate || (showCustomPickup && (!assignmentData.pickupPoint?.trim() || !validFare(customPickupFee)))}
            >
              {assigning ? 'Saving...' : (isEditingAssignment ? 'Save Changes' : 'Assign Route')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Route Dialog */}
      <Dialog open={routeOpen} onOpenChange={onRouteOpenChange}>
        <DialogContent className="sm:max-w-md rounded-3xl p-5 sm:p-6 gap-4">
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="text-base font-bold">{isEditingRoute ? 'Edit Transport Route' : 'Add Transport Route'}</DialogTitle>
            <DialogDescription className="text-xs">{isEditingRoute ? 'Modify details of this transportation route.' : 'Create a new route for school transportation.'}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3.5 py-1 max-h-[70vh] overflow-y-auto pr-1">
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Route Name *</Label>
              <Input placeholder="e.g. North Sector Loop" className="h-10 rounded-full px-4 text-xs sm:text-sm" value={routeData.name} onChange={e => setRouteData((prev: any) => ({...prev, name: e.target.value}))} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="route-fare" className="text-xs font-semibold">Default fare (₹)</Label>
              <Input id="route-fare" type="number" min="0" step="0.01" className="h-10 rounded-full px-4 text-xs sm:text-sm" value={routeData.fee}
                onChange={e => setRouteData((prev: any) => ({...prev, fee:e.target.value}))} />
              <p className="text-[11px] text-muted-foreground">A pickup point’s fare overrides the default. Existing charges stay unchanged when you edit the route.</p>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Assign Vehicle (Optional)</Label>
              <Select value={routeData.vehicleId} onValueChange={v => setRouteData((prev: any) => ({...prev, vehicleId: v}))}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="none" className="rounded-xl text-xs sm:text-sm">No Vehicle</SelectItem>
                  {vehicles.map((v: any) => <SelectItem key={v.id} value={v.id} className="rounded-xl text-xs sm:text-sm">{v.number} ({formatVehicleType(v.type)})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

          </div>
          <DialogFooter className="flex-row gap-2 sm:justify-end pt-1">
            <Button variant="outline" onClick={() => onRouteOpenChange(false)} className="flex-1 sm:flex-none h-10 rounded-full px-5 text-xs font-semibold">Cancel</Button>
            <Button className="flex-1 sm:flex-none h-10 rounded-full bg-brand hover:bg-brand/90 text-white px-5 text-xs font-semibold" onClick={onRouteSubmit} disabled={addingRoute || !routeData.name.trim() || !validFare(routeData.fee)}>
              {addingRoute ? 'Saving...' : (isEditingRoute ? 'Save Changes' : 'Add Route')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Vehicle Dialog */}
      <Dialog open={vehicleOpen} onOpenChange={onVehicleOpenChange}>
        <DialogContent className="sm:max-w-md rounded-3xl p-5 sm:p-6 gap-4">
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="text-base font-bold">{isEditingVehicle ? 'Edit Vehicle' : 'Register Vehicle'}</DialogTitle>
            <DialogDescription className="text-xs">{isEditingVehicle ? 'Modify details of this vehicle in the fleet.' : 'Add a new vehicle to the school transport fleet.'}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3.5 py-1">
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Vehicle Number *</Label>
              <Input placeholder="e.g. DL 01 AB 1234" className="h-10 rounded-full px-4 text-xs sm:text-sm" value={vehicleData.number} onChange={e => setVehicleData((prev: any) => ({...prev, number: e.target.value}))} />
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Type</Label>
                <Select value={vehicleData.type} onValueChange={v => setVehicleData((prev: any) => ({...prev, type: v}))}>
                  <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-2xl">
                     <SelectItem value="bus" className="rounded-xl text-xs sm:text-sm">Bus</SelectItem>
                     <SelectItem value="mini_bus" className="rounded-xl text-xs sm:text-sm">Mini Bus</SelectItem>
                     <SelectItem value="van" className="rounded-xl text-xs sm:text-sm">Van</SelectItem>
                     <SelectItem value="traveler" className="rounded-xl text-xs sm:text-sm">Force Traveler</SelectItem>
                     <SelectItem value="magic" className="rounded-xl text-xs sm:text-sm">Tata Magic</SelectItem>
                     <SelectItem value="auto" className="rounded-xl text-xs sm:text-sm">Auto Rickshaw</SelectItem>
                     <SelectItem value="car" className="rounded-xl text-xs sm:text-sm">Car / Cab</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Capacity</Label>
                <Input type="number" className="h-10 rounded-full px-4 text-xs sm:text-sm" value={vehicleData.capacity} onChange={e => setVehicleData((prev: any) => ({...prev, capacity: e.target.value}))} />
              </div>
            </div>
            {isEditingVehicle && (
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Status</Label>
                <Select value={vehicleData.status} onValueChange={v => setVehicleData((prev: any) => ({...prev, status: v}))}>
                  <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-2xl">
                     <SelectItem value="active" className="rounded-xl text-xs sm:text-sm">Active</SelectItem>
                     <SelectItem value="inactive" className="rounded-xl text-xs sm:text-sm">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter className="flex-row gap-2 sm:justify-end pt-1">
            <Button variant="outline" onClick={() => onVehicleOpenChange(false)} className="flex-1 sm:flex-none h-10 rounded-full px-5 text-xs font-semibold">Cancel</Button>
            <Button className="flex-1 sm:flex-none h-10 rounded-full bg-brand hover:bg-brand/90 text-white px-5 text-xs font-semibold" onClick={onVehicleSubmit} disabled={registeringVehicle || !vehicleData.number}>
              {registeringVehicle ? 'Saving...' : (isEditingVehicle ? 'Save Changes' : 'Register Vehicle')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
