"use client";

import { useUrlTab } from "@/hooks/use-url-tab";
import { scheduleLoad } from "@/lib/schedule-load";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PillTabs } from "@/components/ui/pill-tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  GraduationCap,
  Printer,
  Pencil,
  BookOpen,
  CalendarDays,
  CreditCard,
  MoreHorizontal,
  User,
  Building2,
  Check,
  FileText,
  Upload,
  Download,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  Camera,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { CopyButton } from "@/components/ui/copy-button";
import { DownloadButton, type DownloadState } from "@/components/ui/download-button";
import { toJpeg } from "html-to-image";
import { jsPDF } from "jspdf";
import { createRoot } from "react-dom/client";
import { AdmissionForm, type AdmissionRecord } from "@/app/admission-form/[slug]/[studentId]/admission-form";
import "@/app/admission-form/[slug]/[studentId]/admission-form.css";
import type { StudentInfo } from "./types";
import { toSquareDataUrl } from "@/lib/image-utils";
import { StudentOverviewTab } from "./StudentOverviewTab";
import { StudentProfileSkeleton } from "./StudentProfileSkeleton";
import { ExportStatusDock, type ExportCapsuleStatus } from "../../../attendance/admin/attendance/ExportStatusDock";

const DOC_CATEGORIES = [
  { value: "identity", label: "Identity Proof" },
  { value: "birth", label: "Birth Certificate" },
  { value: "transfer", label: "Transfer Certificate" },
  { value: "report-card", label: "Report Card" },
  { value: "medical", label: "Medical Record" },
  { value: "other", label: "Other" },
];

function formatDocSize(bytes: number) {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  return Math.max(1, Math.round(bytes / 1024)) + " KB";
}

interface StudentDoc {
  id: string;
  name: string;
  category: string;
  fileUrl: string;
  size: number;
  status: string;
  verifiedAt: string | null;
  createdAt: string;
}

interface StudentProfileViewProps {
  student: StudentInfo;
  onBack: () => void;
  canEdit?: boolean;
  onEdit?: (student: StudentInfo) => void;
  onSelectStudent?: (studentId: string) => void;
  isLoading?: boolean;
}

function getInitials(name: string): string {
  if (!name) return "ST";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function StudentProfileView({
  student,
  onBack,
  canEdit = true,
  onSelectStudent,
  isLoading = false,
}: StudentProfileViewProps) {
  const [activeTab, setActiveTab] = useUrlTab("overview", ["overview", "academics", "attendance", "fees", "documents", "more"]);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const [docs, setDocs] = useState<StudentDoc[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [docCategory, setDocCategory] = useState("other");
  const fileRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const [photoSaving, setPhotoSaving] = useState(false);

  const { slug } = useParams<{ slug: string }>();
  const admissionFormHref = `/admission-form/${encodeURIComponent(slug)}/${encodeURIComponent(student.id)}`;

  const [downloadState, setDownloadState] = useState<DownloadState>("idle");
  const downloadTimerRef = useRef<number>(0);
  const [exportStatus, setExportStatus] = useState<ExportCapsuleStatus | null>(null);
  const exportTimerRef = useRef<number>(0);

  const showExportCapsule = useCallback((next: ExportCapsuleStatus, autoClearMs = 0) => {
    window.clearTimeout(exportTimerRef.current);
    setExportStatus(next);
    if (autoClearMs > 0) {
      exportTimerRef.current = window.setTimeout(() => {
        setExportStatus(null);
      }, autoClearMs);
    }
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(downloadTimerRef.current);
      window.clearTimeout(exportTimerRef.current);
    };
  }, []);

  const handleDirectDownload = async () => {
    if (downloadState === "downloading") return;
    setDownloadState("downloading");
    window.clearTimeout(downloadTimerRef.current);
    showExportCapsule({ state: "preparing", label: "Preparing PDF..." });

    let host: HTMLDivElement | null = null;
    let root: ReturnType<typeof createRoot> | null = null;

    try {
      let record: AdmissionRecord | null =
        studentDetails && (studentDetails as any).school ? (studentDetails as AdmissionRecord) : null;

      if (!record) {
        const res = await apiFetch(`/api/students/${encodeURIComponent(student.id)}`, { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load student record");
        record = (await res.json()) as AdmissionRecord;
      }

      if (!record?.school) {
        throw new Error("School information unavailable for PDF");
      }

      host = document.createElement("div");
      Object.assign(host.style, {
        position: "fixed",
        left: "-10000px",
        top: "0",
        width: "210mm",
        background: "#ffffff",
        pointerEvents: "none",
        zIndex: "-1",
      });
      document.body.appendChild(host);

      const generatedAt = new Date().toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      root = createRoot(host);
      root.render(
        <div className="admission-paper" style={{ margin: 0, boxShadow: "none" }}>
          <AdmissionForm student={record} generatedAt={generatedAt} />
        </div>
      );

      // Wait for React commit, fonts, and images
      await new Promise((r) => setTimeout(r, 150));
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => {});
      }
      const images = Array.from(host.querySelectorAll("img"));
      await Promise.all(images.map((img) => img.decode().catch(() => undefined)));

      const sheet = host.querySelector<HTMLElement>(".af-sheet");
      if (!sheet) throw new Error("Admission form failed to render");

      let dataUrl: string;
      try {
        dataUrl = await toJpeg(sheet, {
          quality: 0.95,
          pixelRatio: 2,
          backgroundColor: "#ffffff",
          cacheBust: true,
        });
      } catch {
        const { default: html2canvas } = await import("html2canvas");
        const canvas = await html2canvas(sheet, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
        });
        dataUrl = canvas.toDataURL("image/jpeg", 0.95);
      }

      const img = new window.Image();
      img.src = dataUrl;
      await img.decode();

      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      const pageW = 210, pageH = 297, margin = 8;
      const maxW = pageW - margin * 2, maxH = pageH - margin * 2;
      const ratio = img.width / img.height;
      let w = maxW, h = w / ratio;
      if (h > maxH) { h = maxH; w = h * ratio; }
      pdf.addImage(dataUrl, "JPEG", (pageW - w) / 2, (pageH - h) / 2, w, h);

      const filename = `Admission-Form-${record.username || record.rollNumber || record.name || "Student"}.pdf`.replace(/[/\\?%*:|"<>]/g, "-");
      pdf.save(filename);

      setDownloadState("downloaded");
      showExportCapsule({ state: "done", label: "Admission form downloaded" }, 2400);
      downloadTimerRef.current = window.setTimeout(() => {
        setDownloadState("idle");
      }, 2000);
    } catch (err) {
      console.error("Admission form download failed:", err);
      setDownloadState("failed");
      showExportCapsule({ state: "error", label: "Could not generate PDF. Try Print instead." }, 3500);
      downloadTimerRef.current = window.setTimeout(() => {
        setDownloadState("idle");
      }, 2000);
    } finally {
      try {
        root?.unmount();
      } catch {}
      try {
        host?.remove();
      } catch {}
    }
  };

  // Fetch full student details via REST API
  const { data: studentDetails, isLoading: isDetailsLoading } = useQuery({
    queryKey: ["student-detail", student?.id],
    enabled: !!student?.id,
    queryFn: async () => {
      const res = await apiFetch(`/api/students/${student.id}`);
      if (!res.ok) throw new Error("Failed to load student details");
      return res.json();
    },
  });

  // Fetch transport routes to show the route name
  const { data: routesData } = useQuery({
    queryKey: ["transport-routes-min"],
    enabled: activeTab === "overview" && !!studentDetails?.transport?.routeId,
    queryFn: async () => {
      try {
        const res = await apiFetch("/api/transport-routes?mode=min");
        if (!res.ok) return [];
        const data = await res.json();
        return Array.isArray(data) ? data : (data?.data && Array.isArray(data.data) ? data.data : []);
      } catch (err) {
        console.error("Failed to fetch transport routes:", err);
        return [];
      }
    },
  });

  const routes = Array.isArray(routesData) ? routesData : [];

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return "–";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const calculateAge = (dateStr: string | null | undefined) => {
    if (!dateStr) return "–";
    try {
      const birthDate = new Date(dateStr);
      if (isNaN(birthDate.getTime())) return "–";
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age > 0 ? `${age} years` : "–";
    } catch {
      return "–";
    }
  };

  const currentStudent = studentDetails || student;

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoSaving(true);
    try {
      const res = await apiFetch("/api/students", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: currentStudent.id, avatar: await toSquareDataUrl(file) }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.error || "Failed to save photo");
      queryClient.invalidateQueries({ queryKey: ["student-detail", currentStudent.id] });
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Photo updated");
    } catch (err: any) {
      toast.error(err.message || "Failed to save photo");
    } finally {
      setPhotoSaving(false);
    }
  };
  const transportRoute = studentDetails?.transport
    ? routes.find((r: any) => r?.id === studentDetails.transport.routeId)
    : null;

  const displayStudentId = currentStudent.username || currentStudent.rollNumber || "–";
  const displayRollNo = currentStudent.rollNumber || "–";

  const loadDocs = async () => {
    if (!currentStudent.id) { setDocs([]); return; }
    setDocsLoading(true);
    try {
      const res = await apiFetch("/api/students/documents?studentId=" + currentStudent.id);
      const data = await res.json().catch(() => ({}));
      if (res.ok) setDocs(data.documents || []);
    } catch {
      toast.error("Failed to load documents");
    } finally {
      setDocsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "documents") return scheduleLoad(loadDocs);
  }, [activeTab, currentStudent.id]);

  const handleUploadDoc = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Document must be under 5MB"); return; }
    const reader = new FileReader();
    reader.onloadend = async () => {
      setUploading(true);
      try {
        const res = await apiFetch("/api/students/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentId: currentStudent.id, name: file.name, category: docCategory, fileName: file.name, dataUrl: reader.result }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { toast.error(data.error || "Failed to upload document"); return; }
        toast.success("Document uploaded and verified");
        await loadDocs();
      } catch { toast.error("Failed to upload document"); } finally { setUploading(false); }
    };
    reader.readAsDataURL(file);
  };

  const handleDocStatus = async (id: string, status: string) => {
    try {
      const res = await apiFetch("/api/students/documents", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) { toast.error("Failed to update document status"); return; }
      toast.success(status === "verified" ? "Document verified" : "Document rejected");
      await loadDocs();
    } catch { toast.error("Failed to update document status"); }
  };

  const handleDeleteDoc = async (id: string) => {
    try {
      const res = await apiFetch("/api/students/documents?id=" + id, { method: "DELETE" });
      if (!res.ok) { toast.error("Failed to remove document"); return; }
      toast.success("Document removed");
      await loadDocs();
    } catch { toast.error("Failed to remove document"); }
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: User },
    { id: "academics", label: "Academics", icon: BookOpen },
    { id: "attendance", label: "Attendance", icon: CalendarDays },
    { id: "fees", label: "Fees", icon: CreditCard },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "more", label: "More", icon: MoreHorizontal },
  ] as const;

  if (isLoading || isDetailsLoading) {
    return <StudentProfileSkeleton />;
  }

  return (
    <div className="space-y-3.5 sm:space-y-5 animate-in fade-in duration-200 pb-6">
      {/* Top Breadcrumbs & Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Back Button & Breadcrumb Pills */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group"
          >
            <ArrowLeft className="size-3.5 text-[#0d9488] transition-transform group-hover:-translate-x-0.5" />
            <span>Back</span>
          </button>

          <span className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3 text-xs text-slate-400">
            <span>Students</span>
            <span>›</span>
            <span className="font-semibold text-slate-700 dark:text-zinc-200">Student Profile</span>
          </span>
        </div>

        {/* Actions Right */}
        <div className="flex items-center gap-2 ml-auto">
          {canEdit && (
            <Button
              onClick={() => {
                if (editingSection === "all") {
                  setEditingSection(null);
                } else {
                  setActiveTab("overview");
                  setEditingSection("all");
                }
              }}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-full shadow-2xs cursor-pointer"
            >
              {editingSection === "all" ? <Check className="size-3.5" /> : <Pencil className="size-3.5" />}
              {editingSection === "all" ? "Done" : "Edit Profile"}
            </Button>
          )}

          <Button
            asChild
            variant="outline"
            size="sm"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-slate-700 dark:text-zinc-200 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800/80 shadow-2xs"
          >
            <a href={admissionFormHref} target="_blank" rel="noopener noreferrer" title="Open admission form in a new tab">
              <Printer className="size-3.5" />
              Print
            </a>
          </Button>

          <DownloadButton
            state={downloadState}
            onDownload={handleDirectDownload}
            aria-label="Download admission form PDF"
            title="Download PDF"
            label="Download"
            keepLabel
            variant="theme"
            size="sm"
            className="h-9 rounded-full px-4 text-xs font-semibold shadow-2xs"
          />

          {/* More actions menu button */}
          <button
            type="button"
            className="size-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors shadow-2xs flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="More options"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </div>
      </div>

      {/* Main Profile Header Box with Teachertop/Table Graphic */}
      <div className="relative rounded-2xl border bg-card p-4 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
        <span
          className={`absolute top-3.5 right-3.5 sm:top-5 sm:right-5 size-2.5 rounded-full ${
            !currentStudent.status || currentStudent.status.toLowerCase() === "active"
              ? "bg-emerald-500"
              : "bg-slate-400 dark:bg-zinc-500"
          }`}
          title={
            currentStudent.status
              ? currentStudent.status.charAt(0).toUpperCase() + currentStudent.status.slice(1)
              : "Active"
          }
          aria-label={
            currentStudent.status
              ? currentStudent.status.charAt(0).toUpperCase() + currentStudent.status.slice(1)
              : "Active"
          }
        />
        <div className="flex flex-row items-center justify-between gap-4">
          <div className="flex flex-row items-center gap-3 sm:gap-5 w-full min-w-0">
            {/* Avatar — the tile itself opens the picker, the way the add-student form does */}
            <input ref={photoRef} type="file" accept="image/png,image/jpeg" onChange={handlePhoto} className="hidden" />
            <button
              type="button"
              onClick={() => photoRef.current?.click()}
              disabled={!canEdit || photoSaving}
              aria-label="Change student photo"
              title={canEdit ? "Click to change photo" : undefined}
              className="group relative size-16 sm:size-24 rounded-xl sm:rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border-2 flex items-center justify-center text-emerald-800 dark:text-emerald-300 text-xl sm:text-3xl font-bold shadow-xs shrink-0 overflow-hidden transition-colors enabled:cursor-pointer enabled:hover:border-emerald-500/60"
            >
              {currentStudent.avatar ? (
                <img src={currentStudent.avatar} alt={currentStudent.name} className="size-full object-cover" />
              ) : (
                getInitials(currentStudent.name)
              )}
              {canEdit && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {photoSaving ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" />}
                </span>
              )}
            </button>

            {/* Profile Info Details */}
            <div className="space-y-1.5 flex-1 min-w-0 pr-5">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="text-lg sm:text-2xl font-bold text-foreground tracking-tight truncate">
                  {currentStudent.name}
                </h1>
              </div>

              {/* Class & Section Badge */}
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100/80 text-slate-700 dark:bg-zinc-800/80 dark:text-zinc-200 border border-slate-200/80 dark:border-zinc-700">
                  <GraduationCap className="size-3.5 text-slate-500 dark:text-zinc-400 shrink-0" />
                  {currentStudent.className || "Unassigned"}
                </span>
              </div>

              {/* ID and Roll No with Copy */}
              <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-0.5 text-xs sm:text-sm text-muted-foreground font-medium pt-0.5">
                <div className="flex items-center gap-1.5">
                  <span>Student ID:</span>
                  <span className="font-semibold text-foreground font-mono">{displayStudentId}</span>
                  <CopyButton value={displayStudentId} toastSubject="Student ID" size="sm" />
                </div>

                <span className="hidden sm:inline text-muted-foreground">|</span>

                <div className="flex items-center gap-1.5">
                  <span>Roll No:</span>
                  <span className="font-semibold text-foreground font-mono">{displayRollNo}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Right Side Decorative Graphic Banner */}
          <div className="hidden lg:flex items-end justify-end gap-5 pr-2 self-end shrink-0">
            <div className="text-right italic text-xs text-muted-foreground max-w-[210px] pb-2 leading-relaxed">
              &ldquo;Learning today, leading tomorrow.&rdquo;
            </div>
            <div className="relative w-36 h-28 shrink-0 overflow-hidden">
              <Image
                src="/assets/admin/teachertop.avif"
                alt="Student Illustration"
                fill
                className="object-contain object-bottom-right"
                priority
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation Bar — horizontally scrollable pill row */}
      <PillTabs
        tabs={tabs}
        active={activeTab}
        onChange={(id) => {
          setActiveTab(id);
          setEditingSection(null);
        }}
      />

      {/* Tab Content Section */}
      {activeTab === "overview" ? (
        <StudentOverviewTab
          currentStudent={currentStudent}
          studentDetails={studentDetails}
          transportRoute={transportRoute}
          canEdit={canEdit}
          editingSection={editingSection}
          setEditingSection={setEditingSection}
          formatDate={formatDate}
          calculateAge={calculateAge}
          onSelectStudent={onSelectStudent}
        />
      ) : activeTab === "documents" ? (
        <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-4 sm:p-6 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/70 mb-4">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-foreground">Student Documents</h3>
              <p className="hidden sm:block text-xs text-muted-foreground mt-0.5">
                ID proof, birth &amp; transfer certificates.
              </p>
            </div>
            {canEdit && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Select value={docCategory} onValueChange={setDocCategory}>
                  <SelectTrigger className="flex-1 sm:w-44 h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium shadow-2xs" aria-label="Document category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {DOC_CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value} className="rounded-xl text-xs">
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <label className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer shrink-0">
                  {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
                  {uploading ? "Uploading..." : "Upload"}
                  <input ref={fileRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.txt" onChange={handleUploadDoc} className="hidden" disabled={uploading} />
                </label>
              </div>
            )}
          </div>

          {docsLoading ? (
            <div className="py-14 flex items-center justify-center gap-2 text-muted-foreground text-sm">
              <Loader2 className="size-4 animate-spin text-[#0D9488]" /> Loading documents...
            </div>
          ) : docs.length === 0 ? (
            <div className="py-12 text-center">
              <div className="size-11 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center mx-auto mb-2.5">
                <FileText className="size-5" />
              </div>
              <p className="text-sm font-semibold text-foreground">No documents on record</p>
              <p className="text-xs text-muted-foreground mt-1">Upload ID proof or certificates to complete this profile.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {docs.map((doc) => (
                <div key={doc.id} className="p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/50 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
                      <FileText className="size-4.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-foreground truncate">{doc.name}</p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                        <span>{formatDocSize(doc.size)}</span>
                        <span>•</span>
                        {doc.status === "verified" ? (
                          <span className="flex items-center gap-1 text-[#0D9488] dark:text-teal-300 font-medium"><CheckCircle2 className="size-3" /> Verified</span>
                        ) : doc.status === "rejected" ? (
                          <span className="flex items-center gap-1 text-red-600 dark:text-red-400 font-medium"><XCircle className="size-3" /> Rejected</span>
                        ) : (
                          <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium"><Clock className="size-3" /> Pending review</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {canEdit && doc.status === "pending" && (
                      <>
                        <button type="button" onClick={() => handleDocStatus(doc.id, "verified")} className="inline-flex items-center justify-center size-8 rounded-full text-[#0D9488] hover:bg-[#E6F4F1]/60 transition-colors cursor-pointer" title="Verify document"><CheckCircle2 className="size-4" /></button>
                        <button type="button" onClick={() => handleDocStatus(doc.id, "rejected")} className="inline-flex items-center justify-center size-8 rounded-full text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer" title="Reject document"><XCircle className="size-4" /></button>
                      </>
                    )}
                    <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center size-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent transition-colors" title="Open document"><Download className="size-4" /></a>
                    {canEdit && (
                      <button type="button" onClick={() => handleDeleteDoc(doc.id)} className="inline-flex items-center justify-center size-8 rounded-full text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer" title="Remove document"><Trash2 className="size-4" /></button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="py-20 text-center text-muted-foreground bg-card rounded-2xl border ">
          <Building2 className="size-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm font-medium">No records found for {activeTab}</p>
        </div>
      )}

      <ExportStatusDock status={exportStatus} />
    </div>
  );
}
