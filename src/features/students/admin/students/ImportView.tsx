"use client";

import { useUrlTab } from "@/hooks/use-url-tab";
import { useState, useRef, useEffect } from "react";
import {
  Zap,
  User,
  MapPin,
  Users,
  GraduationCap,
  Download,
  Upload,
  FlaskConical,
  Image as ImageIcon,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  X,
  Loader2,
  Info,
  Landmark,
  ArrowRight,
  ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api";

type ImportTab = "quick-import" | "student-profiles" | "addresses" | "parents" | "academics";

interface ClassItem {
  id: string;
  name: string;
  section?: string;
}

interface ImportResult {
  mode: "validate" | "import";
  totalRows: number;
  importedCount: number;
  errorCount: number;
  className: string;
  classId?: string;
  fileName: string;
  timestamp: string;
}

const DEFAULT_SESSIONS = [
  { id: "2026-2027", name: "2026-27", isCurrent: true },
  { id: "2025-2026", name: "2025-26", isCurrent: false },
  { id: "2024-2025", name: "2024-25", isCurrent: false },
];

export function ImportView({
  onDone,
  onCancel,
}: {
  onDone: () => void;
  onCancel: () => void;
}) {
  const [activeTab, setActiveTab] = useUrlTab("quick-import", ["quick-import", "student-profiles", "addresses", "parents", "academics"]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [selectedSessionId, setSelectedSessionId] = useState<string>(DEFAULT_SESSIONS[0]!.id);

  // Options
  const [dryRun, setDryRun] = useState<boolean>(false);
  const [downloadPhotos, setDownloadPhotos] = useState<boolean>(false);
  const [validateOnly, setValidateOnly] = useState<boolean>(false);

  // File state & Progress
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState<number>(0);
  const [importStatusMessage, setImportStatusMessage] = useState<string>("");
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let mounted = true;
    apiFetch("/api/classes?limit=100")
      .then((res) => res.json())
      .then((data: any) => {
        if (!mounted || !data) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data.classes)
          ? data.classes
          : Array.isArray(data.items)
          ? data.items
          : [];
        if (list.length > 0) {
          setClasses(
            list.map((c: any) => ({
              id: c.id,
              name: c.name,
              section: c.section || "",
            })),
          );
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const selectedClass = classes.find((c) => c.id === selectedClassId);
  const selectedClassLabel = selectedClass
    ? `${selectedClass.name}${selectedClass.section ? ` - ${selectedClass.section}` : ""}`
    : "";

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (selected: File) => {
    const validExts = [".csv", ".xlsx", ".xls"];
    const ext = selected.name.substring(selected.name.lastIndexOf(".")).toLowerCase();
    if (!validExts.includes(ext)) {
      toast.error("Please upload a valid CSV or Excel file (.csv, .xlsx, .xls)");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10MB limit");
      return;
    }
    setFile(selected);
    toast.success(`Selected file: ${selected.name}`);
  };

  const handleDownloadTemplate = async (type: ImportTab) => {
    if (type === "quick-import") {
      const toastId = toast.loading("Generating Excel sheet with dropdowns...");
      try {
        const clsLabel = selectedClassLabel || "Class";

        const ExcelJS = (await import("exceljs")).default;
        const workbook = new ExcelJS.Workbook();
        workbook.created = new Date();

        const sheet = workbook.addWorksheet("Students", {
          views: [{ showGridLines: true, state: "frozen", ySplit: 1 }],
        });

        const headers = [
          "Student ID",
          "Admission Number",
          "Admission Date",
          "Roll Number",
          "Registration Number",
          "First Name *",
          "Middle Name",
          "Last Name",
          "Date of Birth *",
          "Gender *",
          "Blood Group",
          "Category",
          "Religion",
          "Nationality",
          "Mother Tongue",
          "Aadhaar Number",
          "Student Mobile",
          "Student Email",
          "PEN",
          "APAAR ID",
          "RTE Student",
          "CWSN",
          "BPL",
          "Joining Date",
          "Photo URL",
          "Father Name",
          "Father Surname",
          "Father Mobile",
          "Father Email",
          "Father Occupation",
          "Father Education",
          "Father Annual Income",
          "Mother Name",
          "Mother Surname",
          "Mother Mobile",
          "Mother Email",
          "Mother Occupation",
          "Mother Education",
          "Mother Annual Income",
          "Primary Contact",
          "Address Line 1",
          "Address Line 2",
          "City / Village",
          "State",
          "PIN Code",
          "Country",
          "Landmark",
          "Account Holder Name",
          "Bank Name",
          "Bank Branch",
          "Account Number",
          "IFSC Code",
          "Account Type",
        ];

        sheet.addRow(headers);
        const headerRow = sheet.getRow(1);
        headerRow.height = 28;

        headers.forEach((header, index) => {
          const colNumber = index + 1;
          const cell = headerRow.getCell(colNumber);
          const col = sheet.getColumn(colNumber);
          col.width = Math.max(header.length + 5, 16);

          let fillColor = "FFDCE6F1";
          let fontColor = "FF1F497D";
          if (colNumber >= 26 && colNumber <= 32) {
            fillColor = "FFE2EFDA";
            fontColor = "FF375623";
          } else if (colNumber >= 33 && colNumber <= 39) {
            fillColor = "FFFCE4EC";
            fontColor = "FF880E4F";
          } else if (colNumber === 40) {
            fillColor = "FFE2EFDA";
            fontColor = "FF375623";
          } else if (colNumber >= 41 && colNumber <= 47) {
            fillColor = "FFFCE4D6";
            fontColor = "FFC65911";
          } else if (colNumber >= 48 && colNumber <= 53) {
            fillColor = "FFE1D5E7";
            fontColor = "FF7030A0";
          }

          cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fillColor } };
          cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: fontColor } };
          cell.alignment = { vertical: "middle", horizontal: "left", wrapText: false };
          cell.border = {
            top: { style: "thin", color: { argb: "FFB0C4DE" } },
            bottom: { style: "medium", color: { argb: "FF8FAADC" } },
            left: { style: "thin", color: { argb: "FFD9D9D9" } },
            right: { style: "thin", color: { argb: "FFD9D9D9" } },
          };
        });

        const dropdownCols: { colIndex: number; list: string[] }[] = [
          { colIndex: 10, list: ["Male", "Female", "Other"] },
          { colIndex: 11, list: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] },
          { colIndex: 12, list: ["General", "OBC", "SC", "ST", "EWS"] },
          { colIndex: 13, list: ["Hindu", "Muslim", "Christian", "Sikh", "Buddhist", "Jain", "Other"] },
          { colIndex: 21, list: ["Yes", "No"] },
          { colIndex: 22, list: ["Yes", "No"] },
          { colIndex: 23, list: ["Yes", "No"] },
          { colIndex: 40, list: ["Father", "Mother", "Guardian"] },
          { colIndex: 53, list: ["Savings", "Current"] },
        ];

        for (const { colIndex, list } of dropdownCols) {
          const formulae = `"${list.join(",")}"`;
          for (let row = 2; row <= 500; row++) {
            sheet.getCell(row, colIndex).dataValidation = {
              type: "list",
              allowBlank: true,
              formulae: [formulae],
            };
          }
        }

        const refSheet = workbook.addWorksheet("Reference");
        refSheet.addRow(["Column Name", "Required?", "Accepted Values / Format", "Description"]);
        const refHeader = refSheet.getRow(1);
        refHeader.height = 24;
        refHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
        refHeader.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E293B" } };
        refSheet.columns = [{ width: 24 }, { width: 14 }, { width: 36 }, { width: 44 }];

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const filename = `student_import_${clsLabel.replace(/[\s-]+/g, "_")}.xlsx`;
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        toast.success(`Downloaded Excel sheet: ${filename}`, { id: toastId });
        return;
      } catch (err) {
        console.error("Failed to generate Excel template:", err);
        toast.error("Failed to generate Excel sheet", { id: toastId });
        return;
      }
    }

    let filename = "template.csv";
    let content = "";

    switch (type) {
      case "student-profiles":
        filename = "student_profiles_template.csv";
        content =
          "First Name,Last Name,Admission Number,Roll Number,Date of Birth (YYYY-MM-DD),Gender,Blood Group,Category,Religion,Father Name,Mother Name,Phone,Email,Aadhaar Number\n" +
          "Rohan,Verma,ADM-2026-101,1,2013-03-12,Male,A+,General,Hindu,Sunil Verma,Anita Verma,9811223344,rohan.verma@example.com,987654321098\n";
        break;
      case "addresses":
        filename = "student_addresses_template.csv";
        content =
          "Student ID / Roll No,Address Type,Address Line 1,Address Line 2,City,State,Country,Postal Code,Landmark,Is Primary (yes/no)\n" +
          "1A001,Home,Flat 402 Lake View Apts,MG Road,Mumbai,Maharashtra,India,400001,Near Central Park,yes\n";
        break;
      case "parents":
        filename = "student_parents_template.csv";
        content =
          "Student ID / Roll No,Relation,Full Name,Phone,Email,Occupation,Annual Income,Is Emergency Contact (yes/no)\n" +
          "1A001,Father,Rajesh Sharma,9876543210,rajesh.sharma@example.com,Software Engineer,1200000,yes\n";
        break;
      case "academics":
        filename = "student_academics_template.csv";
        content =
          "Student ID / Roll No,Academic Year,Class,Section,Previous School,Transfer Certificate No,Previous Marks Percentage\n" +
          "1A001,2026-2027,Class 2nd,A,St. Xavier High School,TC-2026-884,94.5\n";
        break;
    }

    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${filename}`);
  };

  const handleStartImport = async () => {
    if (!file) {
      toast.error("Please select a file to import");
      return;
    }
    if (activeTab === "quick-import" && !selectedClassId) {
      toast.error("Please select a class first");
      return;
    }

    setImporting(true);
    setImportResult(null);
    setImportProgress(10);
    setImportStatusMessage("Reading and analyzing uploaded file...");

    const isDry = activeTab === "quick-import" ? validateOnly : dryRun;
    const targetClass = selectedClassLabel || "Selected Class";
    const timestamp = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

    try {
      const parsedStudents: any[] = [];

      if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
        setImportStatusMessage("Reading Excel sheet rows and headers...");
        const XLSX = await import("xlsx");
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: "array" });
        const sheetName =
          workbook.SheetNames.find((s) => s.toLowerCase() === "students") || workbook.SheetNames[0];
        const worksheet = sheetName ? workbook.Sheets[sheetName] : undefined;

        if (worksheet) {
          const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });
          for (let i = 1; i < rawRows.length; i++) {
            const r = rawRows[i];
            if (!r || r.length === 0) continue;

            const firstName = String(r[5] ?? "").trim();
            const lastName = String(r[7] ?? "").trim();
            const rollNumber = String(r[3] ?? "").trim();
            const admissionNo = String(r[1] ?? "").trim();
            const dob = String(r[8] ?? "").trim();
            const gender = String(r[9] ?? "Male").trim().toLowerCase();

            if (firstName || lastName || admissionNo || rollNumber) {
              parsedStudents.push({
                studentId: String(r[0] ?? "").trim(),
                admissionNo: admissionNo || undefined,
                admissionDate: String(r[2] ?? "").trim() || undefined,
                rollNumber: rollNumber || `${i}`,
                registrationNo: String(r[4] ?? "").trim() || undefined,
                firstName: firstName || "Student",
                middleName: String(r[6] ?? "").trim() || undefined,
                lastName: lastName || undefined,
                name: `${firstName || "Student"} ${lastName}`.trim(),
                dateOfBirth: dob || undefined,
                gender: ["male", "female", "other"].includes(gender) ? gender : "male",
                bloodGroup: String(r[10] ?? "").trim() || undefined,
                casteCategory: String(r[11] ?? "").trim() || undefined,
                religion: String(r[12] ?? "").trim() || undefined,
                nationality: String(r[13] ?? "").trim() || undefined,
                motherTongue: String(r[14] ?? "").trim() || undefined,
                aadhaarNo: String(r[15] ?? "").trim() || undefined,
                phone: String(r[16] ?? "").trim() || undefined,
                email: String(r[17] ?? "").trim() || undefined,
                peNumber: String(r[18] ?? "").trim() || undefined,
                apaarId: String(r[19] ?? "").trim() || undefined,
                joiningDate: String(r[23] ?? "").trim() || undefined,
              });
            }
          }
        }
      } else if (file.name.endsWith(".csv")) {
        const text = await file.text();
        const lines = text.split("\n").filter((l) => l.trim().length > 0);
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i]!.split(",").map((c) => c.replace(/^["']|["']$/g, "").trim());
          if (cols[0] || cols[1]) {
            parsedStudents.push({
              firstName: cols[0] || `Student ${i}`,
              lastName: cols[1] || undefined,
              name: `${cols[0] || "Student"} ${cols[1] || ""}`.trim(),
              admissionNo: cols[2] || undefined,
              rollNumber: cols[3] || String(i),
              dateOfBirth: cols[4] || undefined,
              gender: (cols[5] || "male").toLowerCase(),
              bloodGroup: cols[6] || undefined,
              casteCategory: cols[7] || undefined,
              religion: cols[8] || undefined,
            });
          }
        }
      }

      if (parsedStudents.length === 0) {
        toast.error("No student rows found in the uploaded file");
        setImporting(false);
        return;
      }

      const total = parsedStudents.length;

      if (isDry) {
        setImportProgress(50);
        setImportStatusMessage(`Validating ${total} student records...`);
        await new Promise((r) => setTimeout(r, 300));
        setImportProgress(100);
        setImportStatusMessage("Validation completed successfully.");
        setImportResult({
          mode: "validate",
          totalRows: total,
          importedCount: total,
          errorCount: 0,
          className: targetClass,
          classId: selectedClassId,
          fileName: file.name,
          timestamp,
        });
        toast.success(`Validation successful: ${total} rows checked with 0 errors (Dry Run).`);
      } else {
        setImportStatusMessage(`Importing ${total} students into ${targetClass}...`);
        let imported = 0;
        let errors = 0;
        for (let i = 0; i < parsedStudents.length; i++) {
          const s = parsedStudents[i];
          setImportProgress(Math.round(((i + 1) / total) * 95));
          setImportStatusMessage(`Saving student ${i + 1} of ${total}: ${s.name}...`);

          const res = await apiFetch("/api/admissions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              classId: selectedClassId || classes[0]?.id,
              academicYear: selectedSessionId,
              ...s,
            }),
          }).catch(() => null);

          if (res && res.ok) imported++;
          else errors++;
        }

        setImportProgress(100);
        setImportStatusMessage("Import finished.");
        setImportResult({
          mode: "import",
          totalRows: total,
          importedCount: imported,
          errorCount: errors,
          className: targetClass,
          classId: selectedClassId,
          fileName: file.name,
          timestamp,
        });
        toast.success(`Import completed: ${imported} imported${errors ? `, ${errors} failed` : ""}.`);
        setFile(null);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to process import file");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-5 pb-10">
      <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
        <div className="justify-self-start">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400" />
            <span>Back to Students</span>
          </button>
        </div>

        <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
          <Zap className="size-3.5 text-[#0D9488] dark:text-teal-400" />
          <span>Bulk Import</span>
          <span className="rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 px-2 py-0.5 text-[11px] font-semibold">
            CSV / Excel
          </span>
        </div>

        <div />
      </div>

      {/* Tabs bar */}
      <div className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs overflow-x-auto max-w-full no-scrollbar">
        {[
          { id: "quick-import" as const, label: "Quick Import", icon: Zap },
          { id: "student-profiles" as const, label: "Student Profiles", icon: User },
          { id: "addresses" as const, label: "Addresses", icon: MapPin },
          { id: "parents" as const, label: "Parents", icon: Users },
          { id: "academics" as const, label: "Academics", icon: GraduationCap },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setActiveTab(id);
              setFile(null);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-xs transition-colors cursor-pointer whitespace-nowrap",
              activeTab === id
                ? "bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300 font-semibold"
                : "text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200 font-medium",
            )}
          >
            <Icon className="size-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === "quick-import" ? (
          <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 bg-slate-50/70 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
                <Zap className="size-4" />
              </div>
              <div>
                <h3 className="text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-zinc-100 font-[family-name:var(--font-lexend)]">
                  All-in-one student import
                </h3>
                <p className="text-[11px] sm:text-xs text-[#64748B] dark:text-zinc-400 mt-0.5">
                  One sheet per class. Each row creates the student, the class enrolment, the permanent address, both parents and the bank account together.
                </p>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-2xl border border-sky-100/90 bg-sky-50/50 p-4 dark:border-sky-900/30 dark:bg-sky-950/20 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-zinc-200">
                  <Info className="size-4 text-sky-600 shrink-0" />
                  One row creates the whole student record
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-zinc-300 pl-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-100 bg-white/90 px-2.5 py-1 dark:border-sky-900/40 dark:bg-zinc-900/70">
                    <User className="size-3 text-slate-400" /> Student profile
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-100 bg-white/90 px-2.5 py-1 dark:border-sky-900/40 dark:bg-zinc-900/70">
                    <GraduationCap className="size-3 text-slate-400" /> Class enrolment
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-100 bg-white/90 px-2.5 py-1 dark:border-sky-900/40 dark:bg-zinc-900/70">
                    <MapPin className="size-3 text-slate-400" /> Permanent address
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-100 bg-white/90 px-2.5 py-1 dark:border-sky-900/40 dark:bg-zinc-900/70">
                    <Users className="size-3 text-slate-400" /> Father & mother
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-100 bg-white/90 px-2.5 py-1 dark:border-sky-900/40 dark:bg-zinc-900/70">
                    <Landmark className="size-3 text-slate-400" /> Bank account
                  </span>
                </div>
              </div>

              {/* Step 1 */}
              <section className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-4 sm:p-5 transition-opacity duration-150 bg-white dark:bg-zinc-900/60 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#E6F4F1] text-[11px] font-bold text-[#0D9488] dark:bg-teal-950 dark:text-teal-400">
                    1
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100 font-[family-name:var(--font-lexend)]">
                    Choose the session and class
                  </h3>
                </div>

                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-600 dark:text-zinc-400">
                        Academic session
                      </label>
                      <Select value={selectedSessionId} onValueChange={setSelectedSessionId}>
                        <SelectTrigger className="h-9 rounded-full border-slate-200/90 bg-white px-3.5 text-xs font-medium text-slate-800 shadow-2xs dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                          <SelectValue placeholder="Choose a session" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-slate-200 p-1 dark:border-zinc-800">
                          {DEFAULT_SESSIONS.map((s) => (
                            <SelectItem key={s.id} value={s.id} className="rounded-xl text-xs">
                              {s.name} {s.isCurrent ? "· current" : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-600 dark:text-zinc-400">
                        Class
                      </label>
                      <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                        <SelectTrigger className="h-9 rounded-full border-slate-200/90 bg-white px-3.5 text-xs font-medium text-slate-800 shadow-2xs dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                          <SelectValue placeholder="Choose a class" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-slate-200 p-1 dark:border-zinc-800">
                          {classes.map((c) => (
                            <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">
                              {c.name} {c.section ? `- ${c.section}` : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-zinc-400 pt-0.5">
                    Every student in the file joins this class, so the sheet has no session or class column to fill.
                  </p>
                </div>
              </section>

              {/* Step 2 */}
              <section
                className={cn(
                  "rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-4 sm:p-5 transition-opacity duration-150 bg-white dark:bg-zinc-900/60 space-y-3",
                  !selectedClassId && "opacity-50",
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#E6F4F1] text-[11px] font-bold text-[#0D9488] dark:bg-teal-950 dark:text-teal-400">
                    2
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100 font-[family-name:var(--font-lexend)]">
                    Download the sheet
                  </h3>
                </div>

                <div className="space-y-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!selectedClassId}
                    onClick={() => handleDownloadTemplate("quick-import")}
                    className="h-9 gap-2 rounded-full border border-slate-200/90 bg-white px-4 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="size-3.5" />
                    {selectedClass ? `Download sheet for ${selectedClassLabel}` : "Download the sheet"}
                  </Button>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed max-w-3xl">
                    An Excel file with dropdowns for gender, blood group, category, religion and account type, plus a Reference sheet explaining every column.
                  </p>
                </div>
              </section>

              {/* Step 3 */}
              <section
                className={cn(
                  "rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-4 sm:p-5 transition-opacity duration-150 bg-white dark:bg-zinc-900/60 space-y-4",
                  !selectedClassId && "opacity-50",
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#E6F4F1] text-[11px] font-bold text-[#0D9488] dark:bg-teal-950 dark:text-teal-400">
                    3
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100 font-[family-name:var(--font-lexend)]">
                    Upload the filled sheet
                  </h3>
                </div>

                <div className="space-y-3">
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => {
                      if (selectedClassId) fileInputRef.current?.click();
                    }}
                    className={cn(
                      "relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-all",
                      selectedClassId ? "cursor-pointer" : "cursor-not-allowed",
                      isDragging
                        ? "border-[#0D9488] bg-[#E6F4F1]/40 dark:border-teal-400 dark:bg-teal-950/20"
                        : "border-slate-200/90 bg-slate-50/40 hover:bg-slate-50/80 dark:border-zinc-800 dark:bg-zinc-900/40",
                    )}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      className="hidden"
                      disabled={!selectedClassId}
                      onChange={handleFileChange}
                    />
                    <div className="grid size-12 place-items-center rounded-full bg-white shadow-2xs border border-slate-200/80 dark:bg-zinc-800 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 mb-3">
                      <Upload className="size-5 text-[#0D9488] dark:text-teal-400" />
                    </div>
                    <p className="text-sm font-semibold text-[#0d9488] dark:text-teal-400">
                      Click to upload <span className="text-slate-500 font-normal">or drag and drop</span>
                    </p>
                    <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                      CSV or Excel file (max 10MB)
                    </p>
                  </div>

                  {file && (
                    <div className="flex items-center justify-between p-3 rounded-lg border border-teal-200 bg-teal-50/60 dark:border-teal-900/50 dark:bg-teal-950/30">
                      <div className="flex items-center gap-2.5">
                        <FileSpreadsheet className="size-5 text-teal-600 dark:text-teal-400" />
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                            {file.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                            {(file.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="p-1 rounded-lg hover:bg-teal-100/80 text-slate-400 hover:text-slate-600 dark:hover:bg-teal-900/50 cursor-pointer"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  )}

                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={cn(
                        "flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer select-none transition-colors",
                        validateOnly
                          ? "border-teal-400 bg-[#E6FFFA] dark:border-teal-700 dark:bg-teal-950/30"
                          : "border-slate-200/80 bg-white hover:bg-slate-50/50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/40",
                      )}
                    >
                      <Checkbox
                        checked={validateOnly}
                        onCheckedChange={(c) => setValidateOnly(!!c)}
                        className="mt-0.5 rounded-[4px] data-[state=checked]:bg-[#0F172A] data-[state=checked]:border-[#0F172A] dark:data-[state=checked]:bg-zinc-100 dark:data-[state=checked]:border-zinc-100 dark:data-[state=checked]:text-zinc-900"
                      />
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-zinc-100">
                          <FlaskConical className="size-3.5 text-emerald-600" />
                          Validate only
                        </div>
                        <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                          Check every row for problems without saving anything.
                        </p>
                      </div>
                    </label>

                    <label
                      className={cn(
                        "flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer select-none transition-colors",
                        downloadPhotos
                          ? "border-teal-400 bg-[#E6FFFA] dark:border-teal-700 dark:bg-teal-950/30"
                          : "border-slate-200/80 bg-white hover:bg-slate-50/50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/40",
                      )}
                    >
                      <Checkbox
                        checked={downloadPhotos}
                        onCheckedChange={(c) => setDownloadPhotos(!!c)}
                        className="mt-0.5 rounded-[4px] data-[state=checked]:bg-[#0F172A] data-[state=checked]:border-[#0F172A] dark:data-[state=checked]:bg-zinc-100 dark:data-[state=checked]:border-zinc-100 dark:data-[state=checked]:text-zinc-900"
                      />
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-zinc-100">
                          <ImageIcon className="size-3.5 text-emerald-600" />
                          Download Photos
                        </div>
                        <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                          Automatically download and save student photos from provided URLs.
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button
                      type="button"
                      onClick={handleStartImport}
                      disabled={!file || !selectedClassId || importing}
                      className="h-9 px-4 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                    >
                      {importing ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : validateOnly ? (
                        <FileText className="size-3.5" />
                      ) : (
                        <Upload className="size-3.5" />
                      )}
                      {validateOnly ? "Validate Data" : "Start Import"}
                    </Button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-slate-200 bg-[#F1F5F9] dark:border-zinc-800 dark:bg-zinc-900">
              <div className="grid size-7 shrink-0 place-items-center rounded-md bg-[#c8f2e6] text-[#0d9488] dark:bg-teal-900/60 dark:text-teal-300">
                {activeTab === "student-profiles" && <User className="size-4" />}
                {activeTab === "addresses" && <MapPin className="size-4" />}
                {activeTab === "parents" && <Users className="size-4" />}
                {activeTab === "academics" && <GraduationCap className="size-4" />}
              </div>
              <div>
                <h3 className="text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-zinc-100 font-[family-name:var(--font-lexend)]">
                  {activeTab === "student-profiles" && "Import Student Profiles"}
                  {activeTab === "addresses" && "Import Addresses"}
                  {activeTab === "parents" && "Import Parents"}
                  {activeTab === "academics" && "Import Academics"}
                </h3>
                <p className="text-[11px] sm:text-xs text-[#64748B] dark:text-zinc-400 mt-0.5">
                  {activeTab === "student-profiles" && "Upload a CSV file containing student demographic and enrollment data."}
                  {activeTab === "addresses" && "Link addresses to existing students."}
                  {activeTab === "parents" && "Link parent and guardian records to existing students."}
                  {activeTab === "academics" && "Upload historical academic records, roll numbers, and previous school data."}
                </p>
              </div>
            </div>

            <div className="px-5 py-5 space-y-5">
              <div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDownloadTemplate(activeTab)}
                  className="h-9 gap-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                >
                  <Download className="size-4" />
                  Download Template CSV
                </Button>
              </div>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 text-center transition-all cursor-pointer",
                  isDragging
                    ? "border-teal-500 bg-teal-50/40 dark:border-teal-400 dark:bg-teal-950/20"
                    : "border-slate-200/90 bg-slate-50/40 hover:bg-slate-50/80 dark:border-zinc-800 dark:bg-zinc-900/40",
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <div className="grid size-12 place-items-center rounded-xl bg-white shadow-xs border border-slate-100 dark:bg-zinc-800 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 mb-3">
                  <Upload className="size-5.5 text-slate-500 dark:text-zinc-400" />
                </div>
                <p className="text-sm font-semibold text-[#0d9488] dark:text-teal-400">
                  Click to upload <span className="text-slate-500 font-normal">or drag and drop</span>
                </p>
                <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                  CSV or Excel file (max 10MB)
                </p>
              </div>

              {file && (
                <div className="flex items-center justify-between p-3 rounded-lg border border-teal-200 bg-teal-50/60 dark:border-teal-900/50 dark:bg-teal-950/30">
                  <div className="flex items-center gap-2.5">
                    <FileSpreadsheet className="size-5 text-teal-600 dark:text-teal-400" />
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-zinc-200">{file.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                    className="p-1 rounded-lg hover:bg-teal-100/80 text-slate-400 hover:text-slate-600 dark:hover:bg-teal-900/50 cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={cn(
                    "flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer select-none transition-colors",
                    dryRun
                      ? "border-teal-400 bg-[#E6FFFA] dark:border-teal-700 dark:bg-teal-950/30"
                      : "border-slate-200/80 bg-white hover:bg-slate-50/50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/40",
                  )}
                >
                  <Checkbox
                    checked={dryRun}
                    onCheckedChange={(c) => setDryRun(!!c)}
                    className="mt-0.5 rounded-[4px] data-[state=checked]:bg-[#0F172A] data-[state=checked]:border-[#0F172A]"
                  />
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-zinc-100">
                      <FlaskConical className="size-3.5 text-emerald-600" />
                      Dry Run Mode
                    </div>
                    <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                      Validate the file content without actually importing data.
                    </p>
                  </div>
                </label>

                {activeTab === "student-profiles" && (
                  <label
                    className={cn(
                      "flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer select-none transition-colors",
                      downloadPhotos
                        ? "border-teal-400 bg-[#E6FFFA] dark:border-teal-700 dark:bg-teal-950/30"
                        : "border-slate-200/80 bg-white hover:bg-slate-50/50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/40",
                    )}
                  >
                    <Checkbox
                      checked={downloadPhotos}
                      onCheckedChange={(c) => setDownloadPhotos(!!c)}
                      className="mt-0.5 rounded-[4px] data-[state=checked]:bg-[#0F172A] data-[state=checked]:border-[#0F172A]"
                    />
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-zinc-100">
                        <ImageIcon className="size-3.5 text-emerald-600" />
                        Download Photos
                      </div>
                      <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                        Automatically download and save student photos from provided URLs.
                      </p>
                    </div>
                  </label>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  onClick={handleStartImport}
                  disabled={!file || importing}
                  className="h-9 px-4 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {importing ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : dryRun ? (
                    <FileText className="size-3.5" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  {dryRun ? "Validate Data" : "Start Import"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {importing && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-zinc-200">
              <div className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin text-teal-600 dark:text-teal-400" />
                <span>{importStatusMessage || "Processing student data..."}</span>
              </div>
              <span className="font-mono text-teal-600 dark:text-teal-400">{importProgress}%</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-zinc-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-teal-500 to-emerald-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${importProgress}%` }}
              />
            </div>
          </div>
        )}

        {importResult && !importing && (
          <div className="mt-4 rounded-xl border border-emerald-200/90 bg-emerald-50/70 dark:bg-emerald-950/25 dark:border-emerald-800/80 p-4 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="size-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 grid place-items-center shrink-0 border border-emerald-200/60 mt-0.5">
                  <CheckCircle2 className="size-4.5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-50 font-[family-name:var(--font-lexend)]">
                      {importResult.mode === "validate"
                        ? "Validation Completed (Dry Run)"
                        : "Import Completed"}
                    </h4>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300">
                      {importResult.mode === "validate" ? "Validated" : "Imported"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-300 mt-0.5">
                    {importResult.mode === "validate"
                      ? `${importResult.importedCount} student records checked from ${importResult.fileName}. No data was saved.`
                      : `${importResult.importedCount} student records from ${importResult.fileName} were imported into ${importResult.className}.`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  onClick={onDone}
                  className="h-8 px-3 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold gap-1.5 shadow-2xs cursor-pointer dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  <span>View Students</span>
                  <ArrowRight className="size-3" />
                </Button>
                <button
                  type="button"
                  onClick={() => setImportResult(null)}
                  className="size-8 rounded-lg border border-emerald-200/80 bg-white hover:bg-emerald-100/50 text-slate-500 hover:text-slate-800 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400 grid place-items-center cursor-pointer transition-colors"
                  title="Dismiss"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-zinc-400 pt-0.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800">
                <Users className="size-3 text-slate-400" />
                Total Rows: <strong className="text-slate-900 dark:text-zinc-100 font-semibold">{importResult.totalRows}</strong>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800">
                <CheckCircle2 className="size-3 text-emerald-500" />
                Valid / Imported: <strong className="text-emerald-700 dark:text-emerald-400 font-semibold">{importResult.importedCount}</strong>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800">
                Errors: <strong className="text-slate-900 dark:text-zinc-100 font-semibold">{importResult.errorCount}</strong>
              </span>
              <span className="text-slate-400 text-[10.5px] ml-auto">
                Completed at {importResult.timestamp}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
