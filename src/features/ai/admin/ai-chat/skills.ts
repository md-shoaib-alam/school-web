type Skill = {
  name: string;
  prompt: string;
  group: string;
  reads?: string[];
  write?: [string, "create" | "edit" | "delete"];
};

const skills: Skill[] = [
  {
    group: "Students",
    name: "Student strength by class",
    prompt: "Show student count by class",
    reads: ["students", "classes"],
  },
  { group: "Fees", name: "Outstanding balances", prompt: "Show pending fees summary", reads: ["fees"] },
  {
    group: "Attendance",
    name: "Daily attendance",
    prompt: "Show attendance summary today",
    reads: ["attendance", "classes"],
  },
  {
    group: "People",
    name: "Teacher status",
    prompt: "How many teachers are active and inactive?",
    reads: ["teachers"],
  },
  {
    group: "Fees",
    name: "Collection trend",
    prompt: "Show fee collection for the last 6 months",
    reads: ["fees"],
  },
  {
    group: "Fees",
    name: "Fee defaulters in Excel",
    prompt: "Excel of fee defaulters, class-wise",
    reads: ["fees", "students", "classes"],
  },
  { group: "Fees", name: "Today's receipts", prompt: "Show fee collection today", reads: ["fees"] },
  {
    group: "Attendance",
    name: "Absentees",
    prompt: "Who was absent today?",
    reads: ["attendance", "students", "classes"],
  },
  {
    group: "Attendance",
    name: "Monthly register",
    prompt: "Show attendance register this month",
    reads: ["attendance", "students", "classes"],
  },
  {
    group: "Students",
    name: "Birthdays",
    prompt: "Show student birthdays this month",
    reads: ["students", "classes"],
  },
  {
    group: "Academics",
    name: "Exam results",
    prompt: "Show exam results",
    reads: ["exams", "students", "classes"],
  },
  { group: "Calendar", name: "Upcoming events", prompt: "Show upcoming school events", reads: ["events"] },
  { group: "Accounts", name: "Monthly expenses", prompt: "Show expenses this month", reads: ["expenses"] },
  { group: "Transport", name: "Bus routes", prompt: "Show bus routes", reads: ["transport"] },
  {
    group: "Timetable",
    name: "Class timetable",
    prompt: "Show timetable for class 1A",
    reads: ["timetable", "classes", "subjects", "teachers"],
  },
  {
    group: "Timetable",
    name: "Generate a week",
    prompt: "Generate timetable for class 1A",
    reads: ["timetable", "classes", "subjects", "teachers"],
    write: ["timetable", "create"],
  },
  {
    group: "Timetable",
    name: "Add a lesson",
    prompt: "Add Maths with Teacher 1 on Monday 09:00-09:45 for class 1A",
    reads: ["timetable", "classes", "subjects", "teachers"],
    write: ["timetable", "create"],
  },
  {
    group: "Timetable",
    name: "Schedule a break",
    prompt: "Add Lunch Break on Monday 11:15-11:45 for class 1A",
    reads: ["timetable", "classes", "subjects", "teachers"],
    write: ["timetable", "create"],
  },
  {
    group: "Timetable",
    name: "Move a lesson",
    prompt: "Move Monday 09:00 to Tuesday 10:00-10:45 for class 1A",
    reads: ["timetable", "classes", "subjects", "teachers"],
    write: ["timetable", "edit"],
  },
  {
    group: "Timetable",
    name: "Swap periods",
    prompt: "Swap Monday 09:00 with Tuesday 09:45 for class 1A",
    reads: ["timetable", "classes", "subjects", "teachers"],
    write: ["timetable", "edit"],
  },
  {
    group: "Timetable",
    name: "Copy a day",
    prompt: "Copy Monday to Tuesday for class 1A",
    reads: ["timetable", "classes", "subjects", "teachers"],
    write: ["timetable", "create"],
  },
  {
    group: "Timetable",
    name: "Remove a period",
    prompt: "Remove Monday 09:00 period for class 1A",
    reads: ["timetable", "classes", "subjects", "teachers"],
    write: ["timetable", "delete"],
  },
  {
    group: "Classes",
    name: "Add a section",
    prompt: "Create class 5 B with capacity 40",
    reads: ["classes"],
    write: ["classes", "create"],
  },
  {
    group: "Classes",
    name: "Change capacity",
    prompt: "Update class 5B capacity to 45",
    reads: ["classes"],
    write: ["classes", "edit"],
  },
  {
    group: "Subjects",
    name: "Create a subject",
    prompt: "Create subject Maths code MAT for class 5B",
    reads: ["subjects", "classes"],
    write: ["subjects", "create"],
  },
  {
    group: "Subjects",
    name: "Assign a teacher",
    prompt: "Assign Teacher 1 to subject Maths for class 5B",
    reads: ["subjects", "classes", "teachers"],
    write: ["subjects", "edit"],
  },
  {
    group: "Events",
    name: "Add a calendar event",
    prompt: "Create event Science fair on 2027-02-15 at Main Hall",
    reads: ["events"],
    write: ["events", "create"],
  },
  {
    group: "Events",
    name: "Reschedule an event",
    prompt: "Move event Science fair from 2027-02-15 to 2027-02-17",
    reads: ["events"],
    write: ["events", "edit"],
  },
  {
    group: "Academics",
    name: "Subject assignments",
    prompt: "Show subjects for class 1A",
    reads: ["classes", "subjects"],
  },
  { group: "Communication", name: "Recent notices", prompt: "Show latest notices", reads: ["notices"] },
  {
    group: "Communication",
    name: "Publish a notice",
    prompt: "Publish notice to teachers - Meeting reminder: Please bring your class attendance register.",
    reads: ["notices"],
    write: ["notices", "create"],
  },
  {
    group: "Communication",
    name: "Edit notice text",
    prompt: "Update notice Meeting reminder: Please bring the updated attendance register.",
    reads: ["notices"],
    write: ["notices", "edit"],
  },
  { group: "Support", name: "My open tickets", prompt: "Show my open support tickets", reads: ["tickets"] },
  {
    group: "Support",
    name: "Submit a support ticket",
    prompt: "Create support ticket Report export: I need help downloading an attendance report.",
    reads: ["tickets"],
    write: ["tickets", "create"],
  },
  {
    group: "People",
    name: "Pending leave requests",
    prompt: "Show pending leave requests",
    reads: ["leaves"],
  },
  {
    group: "Drafts",
    name: "Parent meeting",
    prompt: "Draft a parent-teacher meeting notice with placeholders for the date, time and venue",
  },
  {
    group: "Drafts",
    name: "Revision lesson",
    prompt:
      "Draft a 40-minute revision lesson with practice questions. Ask me for the class and subject first.",
  },
  {
    group: "Drafts",
    name: "Fee reminder",
    prompt:
      "Draft a polite school fee reminder in English and Hindi with placeholders for the amount and due date",
  },
  {
    group: "Guides",
    name: "Admissions",
    prompt: "How do I admit a new student and link an existing parent?",
  },
  { group: "Guides", name: "Timetable", prompt: "How do I set up a class timetable with breaks?" },
  { group: "Guides", name: "Fee setup", prompt: "How do I set up fees and check payment receipts?" },
];

export function availableSkills(admin: boolean, permissions: Record<string, string[]> = {}) {
  return skills.filter(({ reads, group, write }) =>
    reads
      ? admin &&
        (!write || permissions[write[0]]?.includes(write[1])) &&
        reads.every(
          (key) =>
            permissions[key]?.includes("view") || (key === "exams" && permissions.grades?.includes("view")),
        )
      : admin || group === "Drafts",
  );
}
