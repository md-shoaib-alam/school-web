"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { DatePicker } from "@/components/ui/date-picker";
import { ClassSelect } from "@/components/ui/class-select";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { parseStudentsSettings, previewId, shortSchoolYear } from "./settings-format";
import {
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronLeft,
  GraduationCap,
  Loader2,
  Sparkles,
  User,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/graphql/keys";
import { useAppStore } from "@/store/use-app-store";
import { toSquareDataUrl } from "@/lib/image-utils";

const labelCls = "text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400";
const fieldCls =
  "h-10 text-[13px] rounded-xl bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 shadow-none focus-visible:ring-1 focus-visible:ring-teal-500";
const required = <span className="text-red-500 ml-0.5">*</span>;

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 pt-3 pb-1">
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 shrink-0">
        {children}
      </span>
      <span className="h-px flex-1 bg-slate-100 dark:bg-zinc-800" />
    </div>
  );
}

function Field({
  id,
  title,
  req,
  children,
  className = "",
}: {
  id?: string;
  title: string;
  req?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label htmlFor={id} className={labelCls}>
        {title} {req && required}
      </Label>
      {children}
    </div>
  );
}

const emptyForm = {
  studentId: "",
  admissionNo: "",
  admissionDate: "",
  peNumber: "",
  abcId: "",
  apaarId: "",
  title: "",
  firstName: "",
  middleName: "",
  lastName: "",
  dateOfBirth: "",
  gender: "",
  bloodGroup: "",
  religion: "",
  nationality: "Indian",
  motherTongue: "Hindi",
  aadhaarNo: "",
  casteCategory: "",
  email: "",
  phone: "",
  classId: "",
  rollNumber: "",
  registrationNo: "",
  joiningDate: "",
  remarks: "",
};

type AdmissionForm = typeof emptyForm;

export function NewAdmissionView({
  canCreate,
  onDone,
  onCancel,
}: {
  canCreate: boolean;
  onDone: () => void;
  onCancel: () => void;
}) {
  const currentTenantId = useAppStore((s) => s.currentTenantId);
  const queryClient = useQueryClient();

  const [form, setForm] = useState<AdmissionForm>(emptyForm);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof AdmissionForm) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    const classId = new URLSearchParams(window.location.search).get("classId");
    if (classId) setForm((f) => (f.classId ? f : { ...f, classId }));
  }, []);

  const currentYear = new Date().getFullYear();
  const sessionName = `${currentYear}-${String(currentYear + 1).slice(-2)}`;

  const { data: settingsData } = useQuery<Record<string, unknown>>({
    queryKey: ["student-settings", currentTenantId],
    queryFn: async () => {
      const res = await apiFetch("/api/student-settings");
      if (!res.ok) throw new Error("Failed to load settings");
      return res.json();
    },
    enabled: Boolean(currentTenantId),
  });

  const settings = useMemo(() => parseStudentsSettings(settingsData), [settingsData]);

  const previewStudentId = useMemo(
    () =>
      settings.studentId.enabled
        ? previewId(settings.studentId, {
            schoolCode: settings.schoolCode,
            calendarYear: String(currentYear),
            schoolYear: shortSchoolYear(sessionName),
          })
        : null,
    [settings.studentId, settings.schoolCode, currentYear, sessionName],
  );

  const previewAdmissionNo = useMemo(
    () =>
      settings.admissionNo.enabled
        ? previewId(settings.admissionNo, {
            schoolCode: settings.schoolCode,
            calendarYear: String(currentYear),
            schoolYear: shortSchoolYear(sessionName),
          })
        : null,
    [settings.admissionNo, settings.schoolCode, currentYear, sessionName],
  );

  const canSubmit = useMemo(
    () =>
      Boolean(
        (settings.studentId.enabled || form.studentId.trim()) &&
          (settings.admissionNo.enabled || form.admissionNo.trim()) &&
          form.firstName.trim() &&
          form.classId &&
          form.dateOfBirth &&
          form.gender &&
          form.joiningDate,
      ),
    [form, settings.studentId.enabled, settings.admissionNo.enabled],
  );

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Photo must be under 2MB");
      return;
    }
    try {
      setPhotoPreview(await toSquareDataUrl(file));
    } catch {
      toast.error("Could not read that image file");
    }
  };

  const handleSubmit = async () => {
    if (!canSubmit) {
      toast.error("Student ID, Admission No., First name, Class, Date of Birth, Gender and Joining Date are required");
      return;
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }

    const payload: Record<string, string> = {};
    for (const [key, value] of Object.entries(form)) {
      if (value.trim()) payload[key] = value.trim();
    }
    if (photoPreview) payload.avatar = photoPreview;
    payload.academicYear = `${currentYear}-${currentYear + 1}`;

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        throw new Error(data.error || "Failed to admit student");
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.students });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard", currentTenantId] });
      toast.success(`Admitted! ${data.name} — Student ID: ${data.username}, Admission No.: ${data.admissionNo}`);
      setForm(emptyForm);
      setPhotoPreview(null);
      onDone();
    } catch (err: any) {
      toast.error(err.message || "Failed to admit student");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
        <div className="justify-self-start">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400 shrink-0" />
            <span>Back<span className="hidden sm:inline"> to Students</span></span>
          </button>
        </div>

        <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
          <GraduationCap className="size-3.5 text-[#0D9488] dark:text-teal-400" />
          <span>New Admission</span>
          <span className="rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 px-2 py-0.5 text-[11px] font-semibold">
            {sessionName}
          </span>
        </div>

        <div className="justify-self-end flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => toast.info("AI auto-fill is coming soon")}
            className="h-9 rounded-full gap-1.5 px-3.5 text-xs font-semibold border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800"
          >
            <Sparkles className="size-3.5 text-[#0D9488] dark:text-teal-400" />
            AI auto-fill
          </Button>
          <Button
            type="button"
            disabled={!canCreate || submitting || !canSubmit}
            onClick={handleSubmit}
            className="hidden sm:inline-flex h-9 rounded-full gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold shadow-2xs px-4 whitespace-nowrap cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 disabled:opacity-100"
          >
            {submitting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="size-3.5" />
            )}
            {submitting ? "Admitting..." : "Admit student"}
          </Button>
        </div>
      </div>

      {!canCreate && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 px-3 py-2">
          <span className="text-xs text-amber-700 dark:text-amber-400 font-medium">
            Read-only mode: you need create permission on Students to admit a student.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 items-start">
        {/* ── Step 1: Student profile ─────────────────────────────── */}
        <div className="rounded-[20px] border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-3 pb-5 border-b border-slate-100 dark:border-zinc-800">
            <div className="size-10 rounded-2xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center shrink-0 text-blue-600 dark:text-blue-400">
              <User className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Student profile</h2>
                <span className="rounded-md bg-blue-100/70 dark:bg-blue-950/50 px-2 py-0.5 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                  Step 1
                </span>
              </div>
              <p className="text-[12px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Personal details, identification and contact information
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Top row: Photo upload + Student ID, Admission No, Admission Date */}
            <div className="flex flex-col sm:flex-row gap-5 mb-6">
              <Field title="PHOTO">
                <label className="relative size-[100px] shrink-0 cursor-pointer flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-slate-200 dark:border-zinc-700 bg-gradient-to-br from-zinc-50 to-zinc-100/60 dark:from-zinc-800/40 dark:to-zinc-800/20 hover:border-slate-300 transition-colors overflow-hidden">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Student photo preview" className="size-full rounded-2xl object-cover" />
                  ) : (
                    <>
                      <div className="size-8 rounded-full flex items-center justify-center text-slate-400 dark:text-zinc-500">
                        <Camera className="size-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-400">
                        UPLOAD
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handlePhoto(e.target.files?.[0])}
                  />
                </label>
              </Field>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
                <Field id="adm_student_id" title="STUDENT ID" req={!settings.studentId.enabled}>
                  {settings.studentId.enabled ? (
                    <div>
                      <div className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/40 px-3 text-[13px] font-semibold text-slate-800 dark:text-zinc-200 font-mono shadow-none">
                        <span>{previewStudentId || "AUTO"}</span>
                        <span className="rounded bg-emerald-100/80 dark:bg-emerald-950/60 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                          AUTO
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400 dark:text-zinc-500">
                        Assigned automatically when you admit this student.
                      </p>
                    </div>
                  ) : (
                    <Input
                      id="adm_student_id"
                      value={form.studentId}
                      onChange={(e) => set("studentId")(e.target.value)}
                      placeholder={`STU${currentYear}001`}
                      className={fieldCls}
                    />
                  )}
                </Field>
                <Field id="adm_no" title="ADMISSION NO." req={!settings.admissionNo.enabled}>
                  {settings.admissionNo.enabled ? (
                    <div>
                      <div className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/40 px-3 text-[13px] font-semibold text-slate-800 dark:text-zinc-200 font-mono shadow-none">
                        <span>{previewAdmissionNo || "AUTO"}</span>
                        <span className="rounded bg-emerald-100/80 dark:bg-emerald-950/60 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                          AUTO
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400 dark:text-zinc-500">
                        Assigned automatically when you admit this student.
                      </p>
                    </div>
                  ) : (
                    <Input
                      id="adm_no"
                      value={form.admissionNo}
                      onChange={(e) => set("admissionNo")(e.target.value)}
                      placeholder={`ADM${currentYear}001`}
                      className={fieldCls}
                    />
                  )}
                </Field>
                <Field id="adm_date" title="ADMISSION DATE">
                  <DatePicker
                    date={
                      form.admissionDate && !isNaN(new Date(`${form.admissionDate}T00:00:00`).getTime())
                        ? new Date(`${form.admissionDate}T00:00:00`)
                        : undefined
                    }
                    onChange={(d) => set("admissionDate")(d ? format(d, "yyyy-MM-dd") : "")}
                    placeholder="Pick admission date"
                    className={`w-full ${fieldCls}`}
                  />
                </Field>
              </div>
            </div>

            <SectionLabel>GOVERNMENT IDS</SectionLabel>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="adm_pe" title="PE NUMBER">
                <Input id="adm_pe" value={form.peNumber} onChange={(e) => set("peNumber")(e.target.value)} placeholder="PE123456" className={fieldCls} />
              </Field>
              <Field id="adm_abc" title="ABC ID">
                <Input id="adm_abc" value={form.abcId} onChange={(e) => set("abcId")(e.target.value)} placeholder="ABC123456" className={fieldCls} />
              </Field>
              <Field id="adm_apaar" title="APAAR ID">
                <Input id="adm_apaar" value={form.apaarId} onChange={(e) => set("apaarId")(e.target.value)} placeholder="APAAR123456" className={fieldCls} />
              </Field>
            </div>

            <SectionLabel>PERSONAL DETAILS</SectionLabel>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Field title="TITLE">
                <Select value={form.title} onValueChange={set("title")}>
                  <SelectTrigger className={`${fieldCls} w-full`}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Master">Master</SelectItem>
                    <SelectItem value="Miss">Miss</SelectItem>
                    <SelectItem value="Mr">Mr</SelectItem>
                    <SelectItem value="Mrs">Mrs</SelectItem>
                    <SelectItem value="Ms">Ms</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field id="adm_first" title="FIRST NAME" req>
                <Input id="adm_first" value={form.firstName} onChange={(e) => set("firstName")(e.target.value)} placeholder="Rahul" className={fieldCls} />
              </Field>
              <Field id="adm_middle" title="MIDDLE NAME">
                <Input id="adm_middle" value={form.middleName} onChange={(e) => set("middleName")(e.target.value)} placeholder="Kumar" className={fieldCls} />
              </Field>
              <Field id="adm_last" title="LAST NAME">
                <Input id="adm_last" value={form.lastName} onChange={(e) => set("lastName")(e.target.value)} placeholder="Sharma" className={fieldCls} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Field id="adm_dob" title="DATE OF BIRTH" req>
                <DatePicker
                  date={
                    form.dateOfBirth && !isNaN(new Date(`${form.dateOfBirth}T00:00:00`).getTime())
                      ? new Date(`${form.dateOfBirth}T00:00:00`)
                      : undefined
                  }
                  onChange={(d) => set("dateOfBirth")(d ? format(d, "yyyy-MM-dd") : "")}
                  placeholder="Pick date of birth"
                  className={`w-full ${fieldCls}`}
                />
              </Field>
              <Field title="GENDER" req>
                <Select value={form.gender} onValueChange={set("gender")}>
                  <SelectTrigger className={`${fieldCls} w-full`}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field title="BLOOD GROUP">
                <Select value={form.bloodGroup} onValueChange={set("bloodGroup")}>
                  <SelectTrigger className={`${fieldCls} w-full`}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field title="RELIGION">
                <Select value={form.religion} onValueChange={set("religion")}>
                  <SelectTrigger className={`${fieldCls} w-full`}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Hindu", "Muslim", "Christian", "Sikh", "Buddhist", "Jain", "Other"].map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <SectionLabel>ADDITIONAL INFO</SectionLabel>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="adm_nationality" title="NATIONALITY">
                <Input id="adm_nationality" value={form.nationality} onChange={(e) => set("nationality")(e.target.value)} placeholder="Indian" className={fieldCls} />
              </Field>
              <Field id="adm_tongue" title="MOTHER TONGUE">
                <Input id="adm_tongue" value={form.motherTongue} onChange={(e) => set("motherTongue")(e.target.value)} placeholder="Hindi" className={fieldCls} />
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="adm_aadhaar" title="AADHAAR NO.">
                <Input id="adm_aadhaar" value={form.aadhaarNo} onChange={(e) => set("aadhaarNo")(e.target.value)} placeholder="123456789012" className={fieldCls} />
              </Field>
              <Field title="CASTE CATEGORY">
                <Select value={form.casteCategory} onValueChange={set("casteCategory")}>
                  <SelectTrigger className={`${fieldCls} w-full`}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {["General", "OBC", "SC", "ST", "EWS"].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <SectionLabel>CONTACT</SectionLabel>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="adm_email" title="EMAIL ADDRESS">
                <Input id="adm_email" type="email" value={form.email} onChange={(e) => set("email")(e.target.value)} placeholder="student@example.com" className={fieldCls} />
              </Field>
              <Field id="adm_phone" title="MOBILE NUMBER">
                <Input
                  id="adm_phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => set("phone")(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  className={fieldCls}
                />
              </Field>
            </div>
          </div>
        </div>

        {/* ── Step 2: Academic enrollment ─────────────────────────── */}
        <div className="rounded-[20px] border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm xl:sticky xl:top-4 p-6 space-y-6">
          <div className="flex items-center gap-3 pb-5 border-b border-slate-100 dark:border-zinc-800">
            <div className="size-10 rounded-2xl bg-teal-50 dark:bg-teal-950/40 flex items-center justify-center shrink-0 text-teal-600 dark:text-teal-400">
              <GraduationCap className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Academic enrollment</h2>
                <span className="rounded-md bg-teal-100/70 dark:bg-teal-950/50 px-2 py-0.5 text-[11px] font-bold text-teal-700 dark:text-teal-300">
                  Step 2
                </span>
              </div>
              <p className="text-[12px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Class assignment and session details
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <Field title="ACADEMIC SESSION">
              <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/40 px-3 text-[13px] font-medium text-slate-700 dark:text-zinc-200">
                <BookOpen className="size-4 text-emerald-600 shrink-0" />
                {sessionName}
              </div>
            </Field>

            <Field title="CLASS" req>
              <ClassSelect
                value={form.classId}
                onValueChange={set("classId")}
                placeholder="Select class"
                className={`w-full ${fieldCls}`}
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field id="adm_roll" title="ROLL NO.">
                <Input id="adm_roll" value={form.rollNumber} onChange={(e) => set("rollNumber")(e.target.value)} placeholder="1" className={fieldCls} />
              </Field>
              <Field id="adm_reg" title="REGISTRATION NO.">
                <Input id="adm_reg" value={form.registrationNo} onChange={(e) => set("registrationNo")(e.target.value)} placeholder="REG2026001" className={fieldCls} />
              </Field>
            </div>

            <Field id="adm_joining" title="JOINING DATE" req>
              <DatePicker
                date={
                  form.joiningDate && !isNaN(new Date(`${form.joiningDate}T00:00:00`).getTime())
                    ? new Date(`${form.joiningDate}T00:00:00`)
                    : undefined
                }
                onChange={(d) => set("joiningDate")(d ? format(d, "yyyy-MM-dd") : "")}
                placeholder="Pick joining date"
                className={`w-full ${fieldCls}`}
              />
            </Field>

            <Field id="adm_remarks" title="REMARKS">
              <Textarea
                id="adm_remarks"
                value={form.remarks}
                onChange={(e) => set("remarks")(e.target.value)}
                placeholder="Additional notes about the admission..."
                rows={5}
                className="text-[13px] rounded-xl bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 shadow-none focus-visible:ring-1 focus-visible:ring-teal-500"
              />
            </Field>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Capsule Action Bar */}
      <div className="sticky bottom-3 z-20 flex justify-center pt-1 sm:hidden">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md p-1.5 shadow-lg">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold px-5 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!canCreate || submitting || !canSubmit}
            onClick={handleSubmit}
            className="h-9 rounded-full gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold px-5 shadow-2xs cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 disabled:opacity-100"
          >
            {submitting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="size-3.5" />
            )}
            {submitting ? "Admitting..." : "Admit student"}
          </Button>
        </div>
      </div>
    </div>
  );
}
