export type RosterRecord = { id: string; isRte?: boolean | null } & Record<string, unknown>;
export function mapStudent(row: RosterRecord, index: number) {
  const value = (field: string) => String(row[field] ?? "").trim() || "—";
  const title = (field: string) => value(field).replace(/^./, c => c.toUpperCase());
  return {
    id: row.id, sno: index + 1, fullName: value("name"), lastName: value("lastName"),
    admissionNumber: value("admissionNo"), rollNumber: value("rollNumber"),
    classSection: [row.className, row.section].filter(Boolean).join(" - ") || "Unassigned",
    academicYear: value("academicYear"), gender: title("gender"), status: title("status"),
    dob: row.dateOfBirth ? formatDate(value("dateOfBirth")) : "—", photo: value("avatar"),
    category: value("category"), religion: value("religion"), bloodGroup: value("bloodGroup"),
    fatherName: value("fatherName"), motherName: value("motherName"),
    parentPhone: value("parentPhone"), parentEmail: value("parentEmail"), address: value("address"),
    aadhaarNumber: value("aadhaarNumber"), rteStudent: row.isRte == null ? "—" : row.isRte ? "Yes" : "No",
  };
}

export function filterRows(rows: ReturnType<typeof mapStudent>[], classes: string[] = [], years: string[] = [], sortBy?: string, direction = "asc") {
  const yearKey = (year: string) => year.replace(/-20(\d\d)$/, "-$1");
  const selected = rows.filter(row => (!classes.length || classes.includes(row.classSection))
    && (!years.length || years.some(year => yearKey(year) === yearKey(row.academicYear))));
  const key = sortBy === "roll" ? "rollNumber" : sortBy === "admission" ? "admissionNumber" : sortBy;
  if (key === "rollNumber" || key === "admissionNumber" || key === "fullName" || key === "dob") {
    const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
    selected.sort((a, b) => {
      if (a[key] === "—" || b[key] === "—") return Number(a[key] === "—") - Number(b[key] === "—");
      const order = key === "dob" ? parseDDMMYYYY(a.dob) - parseDDMMYYYY(b.dob) : collator.compare(a[key], b[key]);
      return direction === "desc" ? -order : order;
    });
  }
  return selected.map((row, i) => ({ ...row, sno: i + 1 }));
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getUTCDate()).padStart(2, "0");
    const month = String(d.getUTCMonth() + 1).padStart(2, "0");
    const year = d.getUTCFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return dateStr;
  }
}

function parseDDMMYYYY(str: string): number {
  try {
    const parts = str.split("-");
    if (parts.length === 3) {
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const y = parseInt(parts[2], 10);
      return new Date(y, m, d).getTime();
    }
  } catch {}
  return 0;
}
