"use client";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { Camera, Lock, User, Phone, ShieldCheck } from "lucide-react";

const PRESET_AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
];

export interface TeacherEditFields {
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  maritalStatus: string;
  nationality: string;
  religion: string;
  panNumber: string;
  aadhaarNumber: string;
}

interface EditProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initials: string;
  editName: string;
  setEditName: (v: string) => void;
  editPhone: string;
  setEditPhone: (v: string) => void;
  editAddress: string;
  setEditAddress: (v: string) => void;
  editAvatar: string;
  setEditAvatar: (v: string) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSave: (e: React.FormEvent) => void;
  saving?: boolean;
  role?: string;
  email?: string;
  teacherFields?: TeacherEditFields;
  setTeacherFields?: (v: TeacherEditFields) => void;
}

export function EditProfileDialog({
  open,
  onOpenChange,
  initials,
  editName,
  setEditName,
  editPhone,
  setEditPhone,
  editAddress,
  setEditAddress,
  editAvatar,
  setEditAvatar,
  onFileChange,
  onSave,
  saving,
  role,
  email,
  teacherFields,
  setTeacherFields,
}: EditProfileDialogProps) {
  const isTeacher = (role === "teacher" || role === "staff" || role === "student") && !!teacherFields && !!setTeacherFields;
  const isStudent = role === "student";
  const tf = teacherFields as TeacherEditFields;
  const setTf = (patch: Partial<TeacherEditFields>) => setTeacherFields?.({ ...tf, ...patch });

  const inputCls =
    "h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-background dark:bg-zinc-900/60 px-4 text-sm font-medium focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0";
  const selectTriggerCls =
    "data-[size=default]:h-10 w-full rounded-full border-slate-200/90 dark:border-zinc-800 bg-background dark:bg-zinc-900/60 dark:hover:bg-zinc-900 px-4 text-sm font-medium focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={
          (isTeacher ? "sm:max-w-[640px]" : "sm:max-w-[460px]") +
          " rounded-3xl bg-card border-slate-200/90 dark:border-zinc-800 p-5 sm:p-6 gap-4 max-h-[90dvh] overflow-y-auto no-scrollbar shadow-2xl"
        }
      >
        <DialogHeader className="flex flex-row items-center gap-3 text-left space-y-0">
          <div className="size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
            <User className="size-4.5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <DialogTitle className="text-base font-bold tracking-tight">Edit Profile</DialogTitle>
            <DialogDescription className="text-xs">
              {isTeacher
                ? "Email and phone are managed by your school admin."
                : "Update your personal details."}
            </DialogDescription>
          </div>
        </DialogHeader>

        <form onSubmit={onSave} className="space-y-4">
          {/* Compact horizontal Profile Photo + Presets strip */}
          <div className="flex flex-col sm:flex-row items-center gap-4 p-3.5 sm:p-4 bg-muted/40 dark:bg-zinc-900/50 border border-slate-200/80 dark:border-zinc-800 rounded-2xl">
            <div className="relative group shrink-0">
              <Avatar className="size-16 rounded-full border-2 border-brand/25 dark:border-brand/35 shadow-sm">
                <AvatarImage src={editAvatar} className="rounded-full object-cover" />
                <AvatarFallback className="rounded-full text-xl font-bold bg-[#e8efff] text-[#1d44a8] dark:bg-[#132247] dark:text-blue-300">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer">
                <Camera className="size-4 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={onFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-between gap-2">
                <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Choose Avatar
                </Label>
                <label className="text-[11px] font-semibold text-brand dark:text-blue-400 hover:underline cursor-pointer">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onFileChange}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                {PRESET_AVATARS.map((avatarUrl) => (
                  <button
                    key={avatarUrl}
                    type="button"
                    onClick={() => setEditAvatar(avatarUrl)}
                    className={
                      "size-8 rounded-full overflow-hidden border-2 transition-all cursor-pointer " +
                      (editAvatar === avatarUrl
                        ? "border-brand scale-110 shadow-sm"
                        : "border-transparent opacity-75 hover:opacity-100 hover:scale-105")
                    }
                  >
                    <img src={avatarUrl} alt="Preset Avatar" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name" className="text-xs font-medium text-muted-foreground">Full Name</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter your full name"
                className={inputCls}
              />
            </div>

            {isTeacher ? (
              <>
                <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-muted/30 dark:bg-zinc-900/40 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <User className="size-3.5 text-brand dark:text-blue-400" />
                    Personal Details
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">Date of Birth</Label>
                      <DatePicker
                        date={tf.dateOfBirth && !isNaN(new Date(tf.dateOfBirth).getTime()) ? new Date(tf.dateOfBirth) : undefined}
                        onChange={(d) => setTf({ dateOfBirth: d ? d.toISOString().split("T")[0] : "" })}
                        placeholder="Pick date of birth"
                        className="w-full h-10 rounded-full"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">Gender</Label>
                      <Select value={tf.gender || undefined} onValueChange={(v) => setTf({ gender: v })}>
                        <SelectTrigger className={selectTriggerCls}>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl">
                          <SelectItem value="male" className="rounded-xl">Male</SelectItem>
                          <SelectItem value="female" className="rounded-xl">Female</SelectItem>
                          <SelectItem value="other" className="rounded-xl">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">Blood Group</Label>
                      <Select value={tf.bloodGroup || undefined} onValueChange={(v) => setTf({ bloodGroup: v })}>
                        <SelectTrigger className={selectTriggerCls}>
                          <SelectValue placeholder="Select blood group" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl">
                          {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (
                            <SelectItem key={g} value={g} className="rounded-xl">{g}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">Marital Status</Label>
                      <Select value={tf.maritalStatus || undefined} onValueChange={(v) => setTf({ maritalStatus: v })}>
                        <SelectTrigger className={selectTriggerCls}>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl">
                          <SelectItem value="single" className="rounded-xl">Single</SelectItem>
                          <SelectItem value="married" className="rounded-xl">Married</SelectItem>
                          <SelectItem value="divorced" className="rounded-xl">Divorced</SelectItem>
                          <SelectItem value="widowed" className="rounded-xl">Widowed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">Nationality</Label>
                      <Input
                        value={tf.nationality}
                        onChange={(e) => setTf({ nationality: e.target.value })}
                        placeholder="e.g. Indian"
                        className={inputCls}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">Religion</Label>
                      <Select value={tf.religion || undefined} onValueChange={(v) => setTf({ religion: v })}>
                        <SelectTrigger className={selectTriggerCls}>
                          <SelectValue placeholder="Select religion" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl">
                          {["Hindu", "Muslim", "Christian", "Sikh", "Buddhist", "Jain", "Parsi", "Jewish", "Other"].map((r) => (
                            <SelectItem key={r} value={r} className="rounded-xl">{r}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-muted/30 dark:bg-zinc-900/40 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <Phone className="size-3.5 text-brand dark:text-blue-400" />
                    Contact Information
                    <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                      <Lock className="size-3" />
                      Admin managed
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">Email Address</Label>
                      <Input value={email || ""} disabled readOnly className={inputCls + " opacity-70 cursor-not-allowed"} />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">Mobile Number</Label>
                      <Input value={editPhone || ""} disabled readOnly className={inputCls + " opacity-70 cursor-not-allowed tabular-nums"} />
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    To change your email or phone number, contact the school admin office.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-muted/30 dark:bg-zinc-900/40 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <ShieldCheck className="size-3.5 text-brand dark:text-blue-400" />
                    Statutory Details
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {!isStudent && (
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-muted-foreground">PAN Number</Label>
                        <Input
                          value={tf.panNumber}
                          onChange={(e) => setTf({ panNumber: e.target.value.toUpperCase() })}
                          placeholder="ABCDE1234F"
                          maxLength={10}
                          className={inputCls + " font-mono"}
                        />
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">Aadhaar Number</Label>
                      <Input
                        value={tf.aadhaarNumber}
                        onChange={(e) => setTf({ aadhaarNumber: e.target.value.replace(/[^0-9]/g, "").slice(0, 12) })}
                        placeholder="12-digit number"
                        inputMode="numeric"
                        className={inputCls + " font-mono tabular-nums"}
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="edit-phone" className="text-xs font-medium text-muted-foreground">Mobile Number</Label>
                <Input
                  id="edit-phone"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className={inputCls + " tabular-nums"}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="edit-address" className="text-xs font-medium text-muted-foreground">Residential Address</Label>
              <Textarea
                id="edit-address"
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                placeholder="Enter residential address"
                className="rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-background dark:bg-zinc-900/60 px-4 py-3 min-h-[76px] resize-none text-sm font-medium leading-snug focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
              />
            </div>
          </div>

          <DialogFooter className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-4 border-t border-slate-100 dark:border-zinc-800">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-10 px-5 rounded-full text-xs font-semibold cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="h-10 px-5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer"
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}