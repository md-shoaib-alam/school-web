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
  UserPlus,
  Phone,
  Mail,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  RotateCcw,
  Plus,
  Shield,
  Info,
  Camera,
  ChevronLeft,
} from "lucide-react";
import { toast } from "sonner";
import { toSquareDataUrl } from "@/lib/image-utils";

interface CreateParentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  createForm: any;
  setCreateForm: (form: any) => void;
  onCreate: () => void;
  creating: boolean;
}

export function CreateParentDialog({
  open,
  onOpenChange,
  createForm,
  setCreateForm,
  onCreate,
  creating,
}: CreateParentDialogProps) {
  const [showPassword, setShowPassword] = useState(false);

  // Local state for initial snapshot to allow resetting
  const [initialSnapshot, setInitialSnapshot] = useState<any>(createForm);
  const photoRef = useRef<HTMLInputElement>(null);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await toSquareDataUrl(file);
      setCreateForm({ ...createForm, avatar: dataUrl });
      toast.success("Photo attached");
    } catch {
      toast.error("Failed to process photo");
    }
  };

  useEffect(() => {
    if (open) {
      setInitialSnapshot({ ...createForm });
    }
  }, [open]);

  const handleReset = () => {
    setCreateForm({
      name: "",
      email: "",
      phone: "",
      alternatePhone: "",
      occupation: "",
      password: "",
      username: "",
      gender: "male",
      dateOfBirth: "",
      relationship: "Parent",
      address: "",
    });
    toast.info("Form reset to initial values");
  };

  const isFormValid = Boolean(createForm.name?.trim() && createForm.phone?.trim());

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
            <span>Back to Parents</span>
          </button>
        </div>

        <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
          <UserPlus className="size-3.5 text-[#0D9488] dark:text-teal-400" />
          <span>Add New Parent</span>
        </div>

        <div className="justify-self-end flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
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
          onCreate();
        }}
        className="space-y-5"
        autoComplete="on"
      >
        <div className="space-y-5">
            {/* ────────────────────────────────────────────────────────── */}
            {/* SECTION 0: Profile Photo                                   */}
            {/* ────────────────────────────────────────────────────────── */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row sm:items-center gap-5">
              <input ref={photoRef} type="file" accept="image/png,image/jpeg" onChange={handlePhoto} className="hidden" />
              <button
                type="button"
                onClick={() => photoRef.current?.click()}
                className="group size-28 shrink-0 rounded-2xl border-2 border-dashed border-border hover:border-emerald-500/60 bg-muted/30 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer overflow-hidden"
              >
                {createForm.avatar ? (
                  <img src={createForm.avatar} alt="" className="size-full object-cover" />
                ) : (
                  <>
                    <Camera className="size-5 text-muted-foreground group-hover:text-emerald-600 transition-colors" />
                    <span className="text-xs font-semibold text-foreground">Upload photo</span>
                    <span className="text-[10px] text-muted-foreground">JPG or PNG</span>
                  </>
                )}
              </button>

              <div className="flex-1 space-y-1">
                <p className="text-sm font-semibold text-foreground">Parent Photo</p>
                <p className="text-xs text-muted-foreground">Upload a clear photo of the parent. Click the square tile to browse or change photo.</p>
                {createForm.avatar && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCreateForm({ ...createForm, avatar: "" });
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

              {/* Row 1: Full Name, Gender, Relationship */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="p_name" className="text-xs font-semibold text-foreground">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      id="p_name"
                      name="name"
                      autoComplete="name"
                      value={createForm.name || ""}
                      onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                      placeholder="Enter full name"
                      className="pl-9 h-9 text-xs rounded-xl bg-muted  focus-visible:ring-emerald-500"
                    />
                  </div>
                </div>

              {/* Gender */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">
                  Gender
                </Label>
                <Select
                  value={createForm.gender || "male"}
                  onValueChange={(val) => setCreateForm({ ...createForm, gender: val })}
                >
                  <SelectTrigger className="h-9 text-xs rounded-xl bg-muted ">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Relationship with Student(s) (Fixed to Parent on server) */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">
                  Relationship with Student(s) <span className="text-[10px] text-muted-foreground font-normal">(Parent)</span>
                </Label>
                <Select
                  value="Parent"
                  disabled
                >
                  <SelectTrigger className="h-9 text-xs rounded-xl bg-muted  text-muted-foreground cursor-not-allowed">
                    <SelectValue placeholder="Parent" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Parent">Parent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Row 2: Date of Birth & Occupation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Date of Birth */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">
                  Date of Birth <span className="text-muted-foreground font-normal">(Optional)</span>
                </Label>
                <DatePicker
                  date={createForm.dateOfBirth && !isNaN(new Date(createForm.dateOfBirth).getTime()) ? new Date(createForm.dateOfBirth) : undefined}
                  onChange={(d) => {
                    const formatted = d ? d.toISOString().split("T")[0] : "";
                    setCreateForm({ ...createForm, dateOfBirth: formatted });
                  }}
                  placeholder="Pick date of birth"
                  className="w-full h-9 text-xs rounded-xl bg-muted "
                />
              </div>

              {/* Occupation */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">
                  Occupation <span className="text-muted-foreground font-normal">(Optional)</span>
                </Label>
                <Input
                  value={createForm.occupation || ""}
                  onChange={(e) => setCreateForm({ ...createForm, occupation: e.target.value })}
                  placeholder="e.g. Engineer, Business"
                  className="h-9 text-xs rounded-xl bg-muted  focus-visible:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* ────────────────────────────────────────────────────────── */}
          {/* SECTION 2: Contact Information                            */}
          {/* ────────────────────────────────────────────────────────── */}
          <div className="rounded-2xl border  bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b  text-foreground font-semibold text-sm sm:text-base">
              <Phone className="size-4 text-emerald-600" />
              Contact Information
            </div>

            {/* Row 1: Email Address, Phone Number, Alternate Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Email Address */}
              <div className="space-y-1.5">
                <Label htmlFor="p_email" className="text-xs font-semibold text-foreground">
                  Email Address <span className="text-muted-foreground font-normal">(Optional)</span>
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    id="p_email"
                    name="email"
                    autoComplete="email"
                    type="email"
                    value={createForm.email || ""}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    placeholder="parent@example.com"
                    className="pl-9 h-9 text-xs rounded-xl bg-muted  focus-visible:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">
                  Phone Number <span className="text-red-500">*</span>
                </Label>
                <div className="flex rounded-xl overflow-hidden border  bg-muted focus-within:ring-1 focus-within:ring-emerald-500">
                  <span className="inline-flex items-center px-2.5 text-xs text-muted-foreground bg-muted border-r  font-medium">
                    +91
                  </span>
                  <input
                    name="phone"
                    autoComplete="tel"
                    type="tel"
                    value={createForm.phone || ""}
                    onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                    placeholder="Enter phone number"
                    className="w-full h-9 px-3 text-xs bg-transparent focus:outline-none text-foreground"
                  />
                </div>
              </div>

              {/* Alternate Phone */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">
                  Alternate Phone <span className="text-muted-foreground font-normal">(Optional)</span>
                </Label>
                <div className="flex rounded-xl overflow-hidden border  bg-muted focus-within:ring-1 focus-within:ring-emerald-500">
                  <span className="inline-flex items-center px-2.5 text-xs text-muted-foreground bg-muted border-r  font-medium">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={createForm.alternatePhone || ""}
                    onChange={(e) => setCreateForm({ ...createForm, alternatePhone: e.target.value })}
                    placeholder="Enter alternate number"
                    className="w-full h-9 px-3 text-xs bg-transparent focus:outline-none text-foreground"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ────────────────────────────────────────────────────────── */}
          {/* SECTION 3: Address Information                            */}
          {/* ────────────────────────────────────────────────────────── */}
          <div className="rounded-2xl border  bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b  text-foreground font-semibold text-sm sm:text-base">
              <MapPin className="size-4 text-emerald-600" />
              Address Information
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label className="text-xs font-semibold text-foreground">
                  Address <span className="text-muted-foreground font-normal">(Optional)</span>
                </Label>
                <span className="text-[10px] text-muted-foreground">
                  {(createForm.address || "").length}/200
                </span>
              </div>
              <div className="relative">
                <textarea
                  rows={2}
                  value={createForm.address || ""}
                  onChange={(e) => setCreateForm({ ...createForm, address: e.target.value })}
                  placeholder="Enter full address"
                  maxLength={200}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-muted border  focus:outline-none focus:ring-1 focus:ring-emerald-500 text-foreground resize-none"
                />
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
              {/* Parent Login ID */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">
                  Parent Login ID
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-xs">#</span>
                  <Input
                    value={createForm.username || ""}
                    onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                    placeholder="Auto-generate"
                    className="pl-7 h-9 text-xs rounded-xl bg-muted text-foreground  focus-visible:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Login Password */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">
                  Login Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={createForm.password || ""}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    placeholder="Set login password (default: changeme123)"
                    className="pl-9 pr-9 h-9 text-xs rounded-xl bg-muted  focus-visible:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Info notice box */}
            <div className="flex items-center gap-2 p-3 rounded-xl bg-sky-50/60 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/40 text-sky-800 dark:text-sky-300 text-xs">
              <Info className="size-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>
                The parent will use this Login ID and password to access the parent portal. You can share the credentials with them after creation.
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
              className="h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-foreground hover:bg-slate-50 dark:hover:bg-zinc-800 px-5 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={creating || !isFormValid}
              className="h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-xs px-5 gap-1.5 shadow-2xs cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 disabled:opacity-100"
            >
              {creating ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="size-3.5" />
                  Create Parent
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
