"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Loader2,
  User,
  Mail,
  Phone,
  MapPin,
  Upload,
  Camera,
  RotateCcw,
  Plus,
  Shield,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
  Briefcase,
  ShieldCheck,
  Info,
  ChevronLeft,
} from "lucide-react";
import { toast } from "sonner";
import { toSquareDataUrl } from "@/lib/image-utils";
import { StaffFormData, CustomRole, StaffMember, emptyFormData } from "./types";

interface StaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: StaffMember | null;
  formData: StaffFormData;
  setFormData: (data: StaffFormData) => void;
  roles: CustomRole[];
  submitting: boolean;
  onSubmit: () => void;
}

export function StaffDialog({
  open,
  onOpenChange,
  member,
  formData,
  setFormData,
  roles,
  submitting,
  onSubmit,
}: StaffDialogProps) {
  const isCreate = !member;
  const [showPassword, setShowPassword] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  // Track initial snapshot for reset
  const [initialSnapshot, setInitialSnapshot] = useState<StaffFormData>(formData);

  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== (open)) {
    setWasOpen(open);
    if (open) {
      setInitialSnapshot({ ...formData });
      setShowPassword(false);
    }
  }

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await toSquareDataUrl(file);
      setFormData({ ...formData, avatar: dataUrl });
      toast.success("Photo attached — save to apply");
    } catch {
      toast.error("Failed to process photo");
    }
  };

  const handleReset = () => {
    if (isCreate) {
      setFormData(emptyFormData);
    } else {
      setFormData({ ...initialSnapshot });
    }
    toast.info("Form reset to initial values");
  };

  const isFormValid = Boolean(
    formData.name?.trim() &&
    formData.email?.trim() &&
    (member ? true : formData.password?.trim())
  );

  if (!open) return null;

  return (
    <div className="space-y-5 pb-10 animate-in fade-in duration-200">
      {/* Top 3-column Capsule Header */}
      <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
        <div className="justify-self-start">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400" />
            <span>Back to Staff</span>
          </button>
        </div>

        <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
          <Briefcase className="size-3.5 text-[#0D9488] dark:text-teal-400" />
          <span>{isCreate ? "Add New Staff" : "Edit Staff Profile"}</span>
        </div>

        <div className="justify-self-end flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            disabled={submitting}
            className="h-9 rounded-full gap-1.5 px-3.5 text-xs font-semibold border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <RotateCcw className="size-3.5 text-slate-400" />
            Reset
          </Button>
        </div>
      </div>

      {/* Form Boundary */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-5"
        autoComplete="on"
      >
        <div
            className="flex-1 overflow-y-auto px-5 sm:px-8 py-5 space-y-5 overscroll-contain touch-pan-y"
            data-lenis-prevent
          >
            {/* ────────────────────────────────────────────────────────── */}
            {/* SECTION 0: Profile Photo                                  */}
            {/* ────────────────────────────────────────────────────────── */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row sm:items-center gap-5">
              <input ref={photoRef} type="file" accept="image/png,image/jpeg" onChange={handlePhoto} className="hidden" />
              <button
                type="button"
                onClick={() => photoRef.current?.click()}
                className="group size-28 shrink-0 rounded-2xl border-2 border-dashed border-border hover:border-emerald-500/60 bg-muted/30 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer overflow-hidden"
              >
                {formData.avatar ? (
                  <img src={formData.avatar} alt="" className="size-full object-cover" />
                ) : (
                  <>
                    <Camera className="size-5 text-muted-foreground group-hover:text-emerald-600 transition-colors" />
                    <span className="text-xs font-semibold text-foreground">Upload photo</span>
                    <span className="text-[10px] text-muted-foreground">JPG or PNG</span>
                  </>
                )}
              </button>

              <div className="flex-1 space-y-1">
                <p className="text-sm font-semibold text-foreground">Staff Photo</p>
                <p className="text-xs text-muted-foreground">Upload a clear photo of the staff member. Click the square tile to browse or change photo.</p>
                {formData.avatar && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFormData({ ...formData, avatar: "" });
                    }}
                    className="text-xs text-rose-500 hover:underline pt-1 cursor-pointer block"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>

            {/* ────────────────────────────────────────────────────────── */}
            {/* SECTION 1: Personal Information                           */}
            {/* ────────────────────────────────────────────────────────── */}
            <div className="rounded-2xl border  bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b  text-foreground font-semibold text-sm sm:text-base">
                <User className="size-4 text-emerald-600" />
                Personal Information
              </div>

              {/* Row 1: Full Name, Email, Assigned Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="st_name" className="text-xs font-semibold text-foreground">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      id="st_name"
                      name="name"
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter full name"
                      className="pl-9 h-10 text-xs rounded-xl bg-muted  focus-visible:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <Label htmlFor="st_email" className="text-xs font-semibold text-foreground">
                    Email Address <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      id="st_email"
                      name="email"
                      autoComplete="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="staff@school.com"
                      disabled={!isCreate}
                      className="pl-9 h-10 text-xs rounded-xl bg-muted  focus-visible:ring-emerald-500 disabled:opacity-75 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

              {/* Assigned Role */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-foreground">
                    Assigned Role
                  </Label>
                  {formData.customRoleId && formData.customRoleId !== "none" && (
                    <button
                      type="button"
                      className="text-[10px] text-emerald-600 hover:underline"
                      onClick={() => setFormData({ ...formData, customRoleId: "" })}
                    >
                      Clear Role
                    </button>
                  )}
                </div>
                <Select
                  value={formData.customRoleId || "none"}
                  onValueChange={(v) => setFormData({ ...formData, customRoleId: v === "none" ? "" : v })}
                >
                  <SelectTrigger className="h-10 text-xs rounded-xl bg-muted  focus-visible:ring-emerald-500">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <div className="flex items-center gap-2">
                        <Shield className="size-3 text-muted-foreground" />
                        Standard Staff (Default)
                      </div>
                    </SelectItem>
                    {roles.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="size-2 rounded-full"
                            style={{ backgroundColor: r.color || "#10b981" }}
                          />
                          <span>{r.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Row 2: Phone Number */}
            <div className="space-y-1.5">
              <Label htmlFor="st_phone" className="text-xs font-semibold text-foreground">
                Phone Number
              </Label>
              <div className="flex rounded-xl overflow-hidden border  bg-muted focus-within:ring-1 focus-within:ring-emerald-500 max-w-sm">
                <span className="inline-flex items-center px-3 text-xs text-muted-foreground bg-muted border-r  font-medium select-none">
                  +91
                </span>
                <input
                  id="st_phone"
                  name="phone"
                  autoComplete="tel"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Enter phone number"
                  className="w-full h-10 px-3 text-xs bg-transparent focus:outline-none text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground"
                />
              </div>
            </div>

            {/* Row 3: Address */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label htmlFor="st_address" className="text-xs font-semibold text-foreground">
                  Address <span className="text-muted-foreground font-normal">(Optional)</span>
                </Label>
                <span className="text-[10px] text-muted-foreground">{formData.address?.length || 0}/200</span>
              </div>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <textarea
                  id="st_address"
                  rows={2}
                  value={formData.address || ""}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Enter full office or home address"
                  maxLength={200}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-muted border  focus:outline-none focus:ring-1 focus:ring-emerald-500 text-foreground resize-none"
                />
              </div>
            </div>

            {/* Row 4: Personal details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Date of Birth</Label>
                <DatePicker
                  date={formData.dateOfBirth && !isNaN(new Date(formData.dateOfBirth).getTime()) ? new Date(formData.dateOfBirth) : undefined}
                  onChange={(d) => setFormData({ ...formData, dateOfBirth: d ? d.toISOString().split("T")[0] : "" })}
                  placeholder="Pick date of birth"
                  className="w-full h-10 text-xs rounded-xl bg-muted"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Gender</Label>
                <Select value={formData.gender || undefined} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                  <SelectTrigger className="h-10 text-xs rounded-xl bg-muted"><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Blood Group</Label>
                <Select value={formData.bloodGroup || undefined} onValueChange={(v) => setFormData({ ...formData, bloodGroup: v })}>
                  <SelectTrigger className="h-10 text-xs rounded-xl bg-muted"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (<SelectItem key={g} value={g}>{g}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Marital Status</Label>
                <Select value={formData.maritalStatus || undefined} onValueChange={(v) => setFormData({ ...formData, maritalStatus: v })}>
                  <SelectTrigger className="h-10 text-xs rounded-xl bg-muted"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="married">Married</SelectItem>
                    <SelectItem value="divorced">Divorced</SelectItem>
                    <SelectItem value="widowed">Widowed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Nationality</Label>
                <Input value={formData.nationality} onChange={(e) => setFormData({ ...formData, nationality: e.target.value })} placeholder="e.g. Indian" className="h-10 text-xs rounded-xl bg-muted" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Religion</Label>
                <Select value={formData.religion || undefined} onValueChange={(v) => setFormData({ ...formData, religion: v })}>
                  <SelectTrigger className="h-10 text-xs rounded-xl bg-muted"><SelectValue placeholder="Select religion" /></SelectTrigger>
                  <SelectContent>
                    {["Hindu", "Muslim", "Christian", "Sikh", "Buddhist", "Jain", "Parsi", "Jewish", "Other"].map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                <Label className="text-xs font-semibold text-foreground">Alternate Phone <span className="text-muted-foreground font-normal">(Optional)</span></Label>
                <Input type="tel" value={formData.alternatePhone} onChange={(e) => setFormData({ ...formData, alternatePhone: e.target.value })} placeholder="Optional alternate number" className="h-10 text-xs rounded-xl bg-muted" />
              </div>
            </div>
          </div>

          {/* ────────────────────────────────────────────────────────── */}
          {/* SECTION 2: Professional Information                        */}
          {/* ────────────────────────────────────────────────────────── */}
          <div className="rounded-2xl border  bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b  text-foreground font-semibold text-sm sm:text-base">
              <Briefcase className="size-4 text-emerald-600" />
              Professional Information
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Employee ID</Label>
                <Input value={formData.employeeId} onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })} placeholder="Auto-generate if empty" className="h-10 text-xs rounded-xl bg-muted font-mono" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Department</Label>
                <Input value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} placeholder="e.g. Administration" className="h-10 text-xs rounded-xl bg-muted" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Designation</Label>
                <Input value={formData.designation} onChange={(e) => setFormData({ ...formData, designation: e.target.value })} placeholder="e.g. Office Administrator" className="h-10 text-xs rounded-xl bg-muted" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Employment Type</Label>
                <Select value={formData.employmentType || "full-time"} onValueChange={(v) => setFormData({ ...formData, employmentType: v })}>
                  <SelectTrigger className="h-10 text-xs rounded-xl bg-muted"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-Time</SelectItem>
                    <SelectItem value="part-time">Part-Time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="intern">Intern</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Date of Joining</Label>
                <DatePicker
                  date={formData.joiningDate && !isNaN(new Date(formData.joiningDate).getTime()) ? new Date(formData.joiningDate) : undefined}
                  onChange={(d) => setFormData({ ...formData, joiningDate: d ? d.toISOString().split("T")[0] : "" })}
                  placeholder="Pick date of joining"
                  className="w-full h-10 text-xs rounded-xl bg-muted"
                />
              </div>
            </div>
          </div>

          {/* ────────────────────────────────────────────────────────── */}
          {/* SECTION 3: Statutory Information                           */}
          {/* ────────────────────────────────────────────────────────── */}
          <div className="rounded-2xl border  bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b  text-foreground font-semibold text-sm sm:text-base">
              <ShieldCheck className="size-4 text-emerald-600" />
              Statutory Information
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">PAN Number</Label>
                <Input value={formData.panNumber} onChange={(e) => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })} placeholder="ABCDE1234F" maxLength={10} className="h-10 text-xs rounded-xl bg-muted font-mono" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Aadhaar Number</Label>
                <Input value={formData.aadhaarNumber} onChange={(e) => setFormData({ ...formData, aadhaarNumber: e.target.value.replace(/[^0-9]/g, "").slice(0, 12) })} placeholder="12-digit number" inputMode="numeric" className="h-10 text-xs rounded-xl bg-muted font-mono" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Statutory Registrations</Label>
                <div className="flex items-center gap-4 h-10">
                  {([["pfEnabled", "PF"], ["esiEnabled", "ESI"], ["ptEnabled", "PT"]] as const).map(([key, label]) => (
                    <label key={key} className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground cursor-pointer">
                      <input type="checkbox" checked={!!formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.checked })} className="size-3.5 rounded accent-emerald-600 cursor-pointer" />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ────────────────────────────────────────────────────────── */}
          {/* SECTION 4: Account Settings                                */}
          {/* ────────────────────────────────────────────────────────── */}
          <div className="rounded-2xl border  bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b  text-foreground font-semibold text-sm sm:text-base">
              <Shield className="size-4 text-emerald-600" />
              Account Settings
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Login Password / Security Status */}
              <div className="space-y-1.5">
                <Label htmlFor="st_password" className="text-xs font-semibold text-foreground">
                  {isCreate ? "Login Password" : "Password Security"} {isCreate && <span className="text-red-500">*</span>}
                </Label>
                {isCreate ? (
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      id="st_password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Set login password (default: changeme123)"
                      className="pl-9 pr-10 h-10 text-xs rounded-xl bg-muted  focus-visible:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground dark:hover:text-muted-foreground"
                      tabIndex={-1}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                ) : (
                  <div className="h-10 px-3 rounded-xl bg-muted border  flex items-center justify-between text-xs text-muted-foreground">
                    <span>••••••••••••</span>
                    <span className="text-[10px] text-emerald-600 font-medium">Secured</span>
                  </div>
                )}
              </div>

              {/* Account Status */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">
                  Account Status
                </Label>
                <Select
                  value={formData.isActive ? "active" : "inactive"}
                  onValueChange={(val) => setFormData({ ...formData, isActive: val === "active" })}
                >
                  <SelectTrigger className="h-10 text-xs rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <div className="flex items-center gap-2">
                      <span
                        className={`size-2 rounded-full ${
                          formData.isActive ? "bg-emerald-500" : "bg-zinc-400"
                        }`}
                      />
                      <SelectValue />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">
                      <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="size-3.5 text-emerald-500" />
                        Active (Can Log In)
                      </div>
                    </SelectItem>
                    <SelectItem value="inactive">
                      <div className="flex items-center gap-2 text-foreground font-medium">
                        <span className="size-2 rounded-full bg-zinc-400" />
                        Inactive (Access Disabled)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Info notice box matching the screenshot */}
            <div className="flex items-center gap-2 p-3 rounded-xl bg-sky-50/60 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/40 text-sky-800 dark:text-sky-300 text-xs">
              <Info className="size-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>
                The staff member will use their Email Address and this password to access the portal. You can share the credentials with them after creation.
              </span>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Capsule Action Bar */}
        <div className="sticky bottom-3 z-20 flex justify-center pt-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md p-1.5 shadow-lg">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
              className="h-9 px-5 text-xs rounded-full font-semibold text-foreground border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting || !isFormValid}
              className="h-9 px-5 text-xs rounded-full font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white gap-1.5 shadow-2xs cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 disabled:opacity-100"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  {member ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <Plus className="size-3.5 stroke-[2.5]" />
                  {member ? "Update Member" : "Add Staff Member"}
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}