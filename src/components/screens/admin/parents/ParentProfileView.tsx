"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { PillTabs } from "@/components/ui/pill-tabs";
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
  ChevronLeft, Printer, Pencil, MoreVertical,
  User, Users, Phone, Mail, Briefcase,
  Link as LinkIcon, GraduationCap,
  CreditCard, FileText, StickyNote, MoreHorizontal,
  Building2, ChevronUp, ChevronDown, Eye, EyeOff, Lock,
  Upload, MapPin, Unlink2, Camera, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { CopyButton } from "@/components/ui/copy-button";
import { ProfileSection } from "@/components/ui/profile-section";
import { api } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/graphql/keys";
import { toSquareDataUrl } from "@/lib/image-utils";
import { ParentInfo, getInitials } from "./types";

interface ParentProfileViewProps {
  parent: ParentInfo;
  onBack: () => void;
  canEdit?: boolean;
  onEdit?: (parent: ParentInfo) => void;
  onLinkChild?: (parent: ParentInfo) => void;
  onUnlinkChild?: (parentId: string, studentId: string) => void;
}

export function ParentProfileView({
  parent,
  onBack,
  canEdit = true,
  onEdit,
  onLinkChild,
  onUnlinkChild,
}: ParentProfileViewProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"overview"|"children"|"fees"|"documents"|"notes"|"more">("overview");
  const [showPassword, setShowPassword] = useState(false);
  const [collapsed, setCollapsed] = useState({ personal: false, account: false, children: false });

  // Local live state of the parent profile
  const [currentParent, setCurrentParent] = useState<ParentInfo>(parent);

  useEffect(() => {
    setCurrentParent(parent);
  }, [parent]);

  // Keep children reactive to both incoming parent prop and local updates
  const currentChildren = parent?.children ?? currentParent?.children ?? [];

  // Track which section is in independent edit mode
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [savingSection, setSavingSection] = useState<string | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const editPhotoRef = useRef<HTMLInputElement>(null);
  const [photoSaving, setPhotoSaving] = useState(false);

  // Form Data for inline editing
  const [formData, setFormData] = useState({
    name: parent.name || "",
    email: parent.email || "",
    phone: parent.phone || "",
    alternatePhone: parent.alternatePhone || "",
    occupation: parent.occupation || "",
    address: parent.address || "",
    gender: parent.gender || "male",
    dateOfBirth: parent.dateOfBirth || "",
    avatar: parent.avatar || "",
  });

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoSaving(true);
    try {
      const dataUrl = await toSquareDataUrl(file);
      await api.put("/parents", { id: currentParent.id, avatar: dataUrl });
      setCurrentParent((prev) => ({ ...prev, avatar: dataUrl }));
      setFormData((prev) => ({ ...prev, avatar: dataUrl }));
      queryClient.invalidateQueries({ queryKey: queryKeys.parents });
      toast.success("Photo updated");
    } catch (err: any) {
      toast.error(err.message || "Failed to save photo");
    } finally {
      setPhotoSaving(false);
    }
  };

  const toggleCollapse = (key: keyof typeof collapsed) =>
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));

  /** Another section holds the form: this one sits behind it, dimmed. */
  const dimmed = (sec: string) => editingSection !== null && editingSection !== sec;

  const startEdit = (section: string) => {
    setFormData({
      name: currentParent.name || "",
      email: currentParent.email || "",
      phone: currentParent.phone || "",
      alternatePhone: currentParent.alternatePhone || "",
      occupation: currentParent.occupation || "",
      address: currentParent.address || "",
      gender: currentParent.gender || "male",
      dateOfBirth: currentParent.dateOfBirth || "",
      avatar: currentParent.avatar || "",
    });
    setEditingSection(section);
  };

  const cancelEdit = () => {
    setEditingSection(null);
  };

  const saveSection = async (sectionName: string, title: string) => {
    if (sectionName === "personal") {
      if (!formData.name.trim() || !formData.phone.trim()) {
        toast.error("Full Name and Phone Number are required");
        return;
      }
      if (formData.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
          toast.error("Please enter a valid email address");
          return;
        }
      }
    }

    setSavingSection(sectionName);
    try {
      const payload: any = {
        id: currentParent.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        occupation: formData.occupation,
        address: formData.address,
        avatar: formData.avatar || null,
      };

      await api.put("/parents", payload);

      const updated: ParentInfo = {
        ...currentParent,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        alternatePhone: formData.alternatePhone,
        occupation: formData.occupation,
        address: formData.address,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
        avatar: formData.avatar || null,
      };

      setCurrentParent(updated);
      setEditingSection(null);
      toast.success(`${title} updated successfully`);

      queryClient.invalidateQueries({ queryKey: queryKeys.parents });
    } catch (err: any) {
      toast.error(err.response?.data?.error || err.message || "Failed to save changes");
    } finally {
      setSavingSection(null);
    }
  };

  const displayId = currentParent.username || currentParent.id?.slice(-6).toUpperCase() || "—";

  const tabs = [
    { id: "overview",  label: "Overview",       icon: User },
    { id: "children",  label: "Children",        icon: Users },
    { id: "fees",      label: "Fees & Payments", icon: CreditCard },
    { id: "documents", label: "Documents",       icon: FileText },
    { id: "notes",     label: "Notes",           icon: StickyNote },
    { id: "more",      label: "More",            icon: MoreHorizontal },
  ] as const;

  return (
    <div className="space-y-5 animate-in fade-in duration-200 pb-6">

      {/* Top Navigation & Action Row */}
      <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
        <div className="justify-self-start">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400" />
            <span>Back to Parents</span>
          </button>
        </div>

        <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
          <Users className="size-3.5 text-[#0D9488] dark:text-teal-400" />
          <span>Parent Profile</span>
        </div>

        <div className="justify-self-end flex items-center gap-2">
          {canEdit && (
            <Button
              onClick={() => startEdit("personal")}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-full shadow-2xs cursor-pointer"
            >
              <Pencil className="size-3.5" /> Edit Profile
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-full hover:bg-slate-50 dark:hover:bg-zinc-800 shadow-2xs cursor-pointer"
          >
            <Printer className="size-3.5" /> Print
          </Button>
          <button
            className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-500 hover:text-slate-800 hover:bg-slate-50 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors shadow-2xs cursor-pointer"
            aria-label="More options"
          >
            <MoreVertical className="size-4" />
          </button>
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="relative rounded-2xl border  bg-card p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-4 flex-1 min-w-0">
            <div className="flex items-center gap-4">
              {/* Avatar — the tile itself opens the picker, matching the student profile */}
              <input ref={photoRef} type="file" accept="image/png,image/jpeg" onChange={handlePhoto} className="hidden" />
              <button
                type="button"
                onClick={() => photoRef.current?.click()}
                disabled={!canEdit || photoSaving}
                aria-label="Change parent photo"
                title={canEdit ? "Click to change photo" : undefined}
                className="group relative size-16 sm:size-[72px] rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border-2 border-emerald-500/30 flex items-center justify-center text-emerald-800 dark:text-emerald-300 text-xl sm:text-2xl font-bold shadow-xs shrink-0 overflow-hidden transition-colors enabled:cursor-pointer enabled:hover:border-emerald-500/60"
              >
                {currentParent.avatar ? (
                  <img src={currentParent.avatar} alt={currentParent.name} className="size-full object-cover" />
                ) : (
                  getInitials(currentParent.name)
                )}
                {canEdit && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    {photoSaving ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" />}
                  </span>
                )}
              </button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-foreground tracking-tight truncate">{currentParent.name}</h1>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/80">Parent / Guardian</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/80">
                    <span className="size-1.5 rounded-full bg-emerald-500" />Active
                  </span>
                </div>
              </div>
            </div>

            {/* Horizontal info row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 pt-4 mt-3 border-t ">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-muted"><User className="size-3.5 text-emerald-600 dark:text-emerald-400" /></div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-medium leading-none mb-0.5">Parent Login ID</p>
                  <div className="flex items-center gap-1">
                    <p className="text-xs font-bold text-foreground font-mono">{displayId}</p>
                    <CopyButton value={displayId} toastSubject="Login ID" size="sm" />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-muted"><Mail className="size-3.5 text-emerald-600 dark:text-emerald-400" /></div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-medium leading-none mb-0.5">Email Address</p>
                  <div className="flex items-center gap-1">
                    <p className="text-xs font-bold text-foreground break-all">{currentParent.email}</p>
                    <CopyButton value={currentParent.email} toastSubject="Email" size="sm" className="shrink-0" />
                  </div>
                </div>
              </div>
              {currentParent.phone && (
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-muted"><Phone className="size-3.5 text-emerald-600 dark:text-emerald-400" /></div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-medium leading-none mb-0.5">Phone Number</p>
                    <div className="flex items-center gap-1">
                      <p className="text-xs font-bold text-foreground">{currentParent.phone}</p>
                      <CopyButton value={currentParent.phone || ""} toastSubject="Phone" size="sm" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Illustration */}
          <div className="hidden lg:flex flex-col items-end justify-end gap-2 shrink-0 self-end">
            <p className="text-right text-xs text-muted-foreground italic font-medium leading-snug max-w-[130px]">Together for a Brighter Tomorrow</p>
            <div className="relative w-40 h-28 shrink-0">
              <Image src="/assets/admin/parenttop.avif" alt="Parent Illustration" fill className="object-contain object-bottom-right" priority />
            </div>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <PillTabs tabs={tabs} active={activeTab} onChange={setActiveTab} />

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-4">

          {/* Personal & Contact Information Card */}
          <ProfileSection
            icon={User}
            title="Personal & Contact Information"
            editing={editingSection === "personal"}
            collapsed={collapsed.personal}
            saving={savingSection === "personal"}
            canEdit={canEdit}
            dimmed={dimmed("personal")}
            onEdit={() => startEdit("personal")}
            onCancel={cancelEdit}
            onSave={() => saveSection("personal", "Personal & Contact Information")}
            onToggleCollapse={() => toggleCollapse("personal")}
            view={
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Full Name</p>
                  <p data-travel="name" className="text-sm font-semibold text-foreground truncate">{currentParent.name}</p>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Relationship</p>
                  <p className="text-sm font-semibold text-foreground truncate">Parent / Guardian</p>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Phone Number</p>
                  <p data-travel="phone" className="text-sm font-semibold text-foreground truncate">{currentParent.phone || "—"}</p>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Gender</p>
                  <p className="text-sm font-semibold text-foreground truncate capitalize">{currentParent.gender || "—"}</p>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Date of Birth</p>
                  <p className="text-sm font-semibold text-foreground truncate">{currentParent.dateOfBirth || "—"}</p>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Email Address</p>
                  <p data-travel="email" className="text-sm font-semibold text-foreground truncate">{currentParent.email}</p>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Occupation</p>
                  <p className="text-sm font-semibold text-foreground truncate">{currentParent.occupation || "—"}</p>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Address</p>
                  <p data-travel="address" className="text-sm font-semibold text-foreground truncate">{currentParent.address || "Bangalore, Karnataka"}</p>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Alternate Phone</p>
                  <p className="text-sm font-semibold text-foreground truncate">{currentParent.alternatePhone || "—"}</p>
                </div>
              </div>
            }
            form={
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <Label data-fade className="text-xs font-semibold text-foreground">
                      Full Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      data-travel="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Parent Name"
                      className="h-9 text-xs rounded-xl bg-muted "
                    />
                  </div>

                  {/* Email Address */}
                  <div className="space-y-1.5">
                    <Label data-fade className="text-xs font-semibold text-foreground">
                      Email Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      data-travel="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="parent@school.com"
                      className="h-9 text-xs rounded-xl bg-muted "
                    />
                  </div>

                  {/* Phone Number */}
                  <div className="space-y-1.5">
                    <Label data-fade className="text-xs font-semibold text-foreground">
                      Phone Number <span className="text-red-500">*</span>
                    </Label>
                    <div
                      data-travel="phone"
                      className="flex rounded-xl overflow-hidden border  bg-muted focus-within:ring-1 focus-within:ring-emerald-500"
                    >
                      <span className="inline-flex items-center px-2.5 text-xs text-muted-foreground bg-muted border-r  font-medium">
                        +91
                      </span>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="Enter phone number"
                        className="w-full h-9 px-3 text-xs bg-transparent focus:outline-none text-foreground"
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label data-fade className="text-xs font-semibold text-foreground">
                      Address
                    </Label>
                    <Input
                      data-travel="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="City, State / Full Address"
                      className="h-9 text-xs rounded-xl bg-muted "
                    />
                  </div>

                  {/* Photo Upload */}
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label data-fade className="text-xs font-semibold text-foreground">Parent Photo</Label>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <input ref={editPhotoRef} type="file" accept="image/png,image/jpeg" onChange={async (e) => {
                        const file = e.target.files?.[0]; e.target.value = "";
                        if (!file) return;
                        try {
                          const dataUrl = await toSquareDataUrl(file);
                          setFormData({ ...formData, avatar: dataUrl });
                          toast.success("Photo attached — save to apply");
                        } catch {
                          toast.error("Failed to process photo");
                        }
                      }} className="hidden" />
                      <button
                        type="button"
                        onClick={() => editPhotoRef.current?.click()}
                        className="group size-24 shrink-0 rounded-2xl border-2 border-dashed border-border hover:border-emerald-500/60 bg-muted/30 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer overflow-hidden"
                      >
                        {formData.avatar ? (
                          <img src={formData.avatar} alt="" className="size-full object-cover" />
                        ) : (
                          <>
                            <Camera className="size-4 text-muted-foreground group-hover:text-emerald-600 transition-colors" />
                            <span className="text-[11px] font-semibold text-foreground">Upload photo</span>
                            <span className="text-[9px] text-muted-foreground">JPG or PNG</span>
                          </>
                        )}
                      </button>
                      {formData.avatar && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, avatar: "" })}
                          className="text-xs text-rose-500 hover:underline cursor-pointer"
                        >
                          Remove photo
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            }
          />

          {/* Account Information Card */}
          <ProfileSection
            icon={Lock}
            title="Account Information"
            editing={editingSection === "account"}
            collapsed={collapsed.account}
            saving={savingSection === "account"}
            canEdit={canEdit}
            dimmed={dimmed("account")}
            onEdit={() => startEdit("account")}
            onCancel={cancelEdit}
            onSave={() => saveSection("account", "Account Information")}
            onToggleCollapse={() => toggleCollapse("account")}
            view={
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Parent Login ID</p>
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold font-mono text-foreground">{displayId}</p>
                    <CopyButton value={displayId} toastSubject="Login ID" />
                  </div>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Password</p>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-foreground tracking-widest">••••••••••</p>
                    <button onClick={() => setShowPassword(p => !p)} className="text-muted-foreground hover:text-foreground dark:hover:text-muted-foreground transition-colors">
                      {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Account Created</p>
                  <p className="text-sm font-semibold text-foreground">—</p>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Account Status</p>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/60">
                    <span className="size-1.5 rounded-full bg-emerald-500" /> Active
                  </span>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Last Login</p>
                  <p className="text-sm font-semibold text-foreground">Never</p>
                </div>
                <div>
                  <p data-fade className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide mb-1">Created By</p>
                  <p className="text-sm font-semibold text-foreground">School Admin</p>
                </div>
              </div>
            }
            form={
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label data-fade className="text-xs font-semibold text-foreground">
                      Occupation
                    </Label>
                    <Input
                      value={formData.occupation}
                      onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                      placeholder="e.g. Engineer, Business"
                      className="h-9 text-xs rounded-xl bg-muted "
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label data-fade className="text-xs font-semibold text-foreground">
                      Alternate Phone
                    </Label>
                    <Input
                      value={formData.alternatePhone}
                      onChange={(e) => setFormData({ ...formData, alternatePhone: e.target.value })}
                      placeholder="Enter alternate phone"
                      className="h-9 text-xs rounded-xl bg-muted "
                    />
                  </div>
                </div>
              </div>
            }
          />

          {/* Linked Children Card */}
          <div className={`bg-card rounded-2xl border  shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden transition-[opacity,filter] duration-300 ${
            editingSection !== null ? "opacity-60 blur-[1.5px]" : ""
          }`}>
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b ">
              <div className="flex items-center gap-2.5">
                <Users className="size-4 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-sm font-bold text-foreground">Linked Children ({currentChildren.length})</h2>
              </div>
              <div className="flex items-center gap-1">
                {onLinkChild && (
                  <button onClick={() => onLinkChild(currentParent)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-lg border border-emerald-200/70 dark:border-emerald-800/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors">
                    <LinkIcon className="size-3.5" /> Link Child
                  </button>
                )}
                <button onClick={() => toggleCollapse("children")} className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground ml-1">
                  {collapsed.children ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
                </button>
              </div>
            </div>
            {!collapsed.children && (
              <div className="px-5 sm:px-6 py-5">
                {currentChildren.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10">
                    <GraduationCap className="size-10 text-muted-foreground mb-3" />
                    <p className="text-sm font-semibold text-muted-foreground">No children linked to this parent</p>
                    <p className="text-xs text-muted-foreground mt-1 text-center max-w-xs">
                      Click on &ldquo;Link Child&rdquo; to add and link a student to this parent.
                    </p>
                    {onLinkChild && (
                      <Button onClick={() => onLinkChild(currentParent)} className="mt-5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl px-6 gap-2">
                        <LinkIcon className="size-3.5" /> Link Child
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentChildren.map((child) => (
                      <div key={child.id} className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-muted border  hover:border-emerald-200 dark:hover:border-emerald-800/60 transition-colors">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="size-10 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-base shrink-0">
                            {child.gender === "male" ? "👦" : "👧"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-foreground truncate">{child.name}</p>
                            <p className="text-[11px] text-muted-foreground font-medium truncate mt-0.5">{child.className || "Unassigned"} · Roll {child.rollNumber}</p>
                          </div>
                        </div>
                        {onUnlinkChild ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onUnlinkChild(currentParent.id, child.id);
                            }}
                            title="Unlink student"
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors shrink-0"
                          >
                            <Unlink2 className="size-4" />
                          </button>
                        ) : (
                          <GraduationCap className="size-4 text-muted-foreground shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Children Tab */}
      {activeTab === "children" && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
                <Users className="size-4" />
              </span>
              <h2 className="text-sm font-bold text-foreground truncate">All Linked Children</h2>
              <span className="inline-flex items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 px-2 py-0.5 text-[11px] font-semibold">
                {currentChildren.length}
              </span>
            </div>
            {onLinkChild && (
              <button
                onClick={() => onLinkChild(currentParent)}
                className="inline-flex items-center gap-1.5 h-8 text-xs font-semibold text-[#0D9488] dark:text-teal-300 bg-[#E6F4F1]/70 hover:bg-[#E6F4F1] dark:bg-teal-950/40 dark:hover:bg-teal-950/70 px-3.5 rounded-full border border-[#0D9488]/25 transition-colors shrink-0 cursor-pointer"
              >
                <LinkIcon className="size-3.5" /> Link Child
              </button>
            )}
          </div>
          {currentChildren.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 border border-dashed border-slate-200 dark:border-zinc-700 rounded-2xl bg-slate-50/60 dark:bg-zinc-800/30">
              <GraduationCap className="size-9 text-slate-300 dark:text-zinc-600 mb-2.5" />
              <p className="text-sm font-medium text-muted-foreground">No children linked</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {currentChildren.map((child) => {
                const childAvatar = (child as any).avatar as string | undefined;
                return (
                  <div
                    key={child.id}
                    className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/80 dark:border-zinc-800 hover:border-[#0D9488]/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="size-11 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 border border-[#0D9488]/20 flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
                          {childAvatar ? (
                            <img src={childAvatar} alt={child.name} className="size-full object-cover" />
                          ) : (
                            getInitials(child.name)
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">{child.name}</p>
                          <p className="text-[11px] text-muted-foreground font-medium mt-0.5">{child.className || "Unassigned"}</p>
                        </div>
                      </div>
                      {onUnlinkChild && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUnlinkChild(currentParent.id, child.id);
                          }}
                          title="Unlink student"
                          className="size-8 rounded-full inline-flex items-center justify-center border border-slate-200/80 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors shrink-0 cursor-pointer"
                        >
                          <Unlink2 className="size-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200/70 dark:border-zinc-700/70">
                      <div>
                        <p className="text-[10px] text-slate-400 dark:text-zinc-500 uppercase tracking-wider font-semibold">Roll No</p>
                        <p className="text-xs font-semibold text-foreground mt-0.5 font-mono">{child.rollNumber || "—"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 dark:text-zinc-500 uppercase tracking-wider font-semibold">Gender</p>
                        <p className="text-xs font-semibold text-foreground mt-0.5 capitalize">{child.gender || "—"}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Placeholder tabs */}
      {(activeTab === "fees" || activeTab === "documents" || activeTab === "notes" || activeTab === "more") && (
        <div className="py-20 text-center text-muted-foreground bg-card rounded-2xl border ">
          <Building2 className="size-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm font-medium">Coming soon</p>
        </div>
      )}

      {/* Mobile Edit Button */}
      {canEdit && (
        <div className="sm:hidden sticky bottom-4 z-10 pt-2">
          <Button onClick={() => startEdit("personal")} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl py-3 gap-2 shadow-lg shadow-emerald-600/20">
            <Pencil className="size-4" /> Edit Profile
          </Button>
        </div>
      )}
    </div>
  );
}
