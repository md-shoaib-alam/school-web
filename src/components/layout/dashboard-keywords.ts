export const actionKeywords: Record<string, string[]> = {
  // --- People Management ---
  "students": ["learner", "pupil", "admission", "enrollment", "student list"],
  "teachers": ["faculty", "instructor", "professor", "educator", "teacher list"],
  "parents": ["guardian", "mother", "father", "family", "parent list"],
  "staff": ["employee", "hr", "payroll", "non-academic", "staff list"],

  // --- Academic Management ---
  "academic-years": ["session", "term", "year", "calendar", "academic year"],
  "classes": ["section", "grade", "classroom", "division", "class list"],
  "subjects": ["course", "curriculum", "syllabus", "book", "subject list"],
  "timetable": ["schedule", "routine", "period", "class time"],
  "calendar": ["events", "holiday", "agenda", "dates"],

  // --- Attendance Group ---
  "my-attendance": ["my attendance", "self attendance", "check in", "check out", "qr scan", "punch in", "attendance log", "my punch"],
  "attendance": ["present", "absent", "roll call", "student attendance"],
  "teacher-attendance": ["present", "absent", "staff check-in", "teacher attendance"],
  "staff-attendance": ["present", "absent", "employee check-in", "staff attendance"],

  // --- Exam Management ---
  "exams": ["test", "assessment", "quiz", "examination", "exam list"],
  "results-entry": ["marks entry", "grades", "exam scores", "result entry"],
  "published-results": ["report card", "marksheet", "scores", "published results"],
  "admit-cards": ["hall ticket", "exam card", "examination pass", "admit card"],
  "print-marksheet": ["report card print", "grade sheet", "marksheet print"],

  // --- Promotions Group ---
  "promotions": ["class change", "move class", "section change", "class upgrade", "pass student", "promote"],
  "bulk-promote": ["mass promotion", "bulk class upgrade", "promote all"],
  "graduated": ["alumni", "passout"],

  // --- Leave Management ---
  "student-leaves": ["leave request", "sick leave", "holiday application", "time off"],
  "teacher-leaves": ["staff leave", "time off", "vacation request"],
  "staff-leaves": ["employee leave", "time off", "vacation application"],

  // --- Certificates ---
  "certificates": ["tc", "transfer certificate", "bonafide", "diploma"],

  // --- Fees Group ---
  "fees": ["concessions", "discount", "scholarship", "fee waiver", "payment settings", "fee categories", "fee types", "fee groups", "set fees", "fee setup", "fee structure", "pricing", "fees cost"],
  "fee-categories": ["fee types", "fee groups"],
  "fee-concessions": ["add concession","discount", "scholarship", "fee waiver", "rebate"],
  "make-payment": ["fee status", "make payment", "dues", "outstanding", "defaulters", "paid fees", "pay online", "invoice", "bill", "fee pay"],
  "check-receipt": ["invoice", "receipt", "bill", "payment check"],
  "fee-status": ["dues", "defaulters", "outstanding", "paid fees"],
  "check-payments": ["payments & receipts", "daily cash", "register", "refunds", "check receipt", "check payments", "payment check", "invoice", "payment history", "transactions", "ledger"],
  "daily-cash": ["register", "cash count", "reconciliation"],
  "refunds": ["return", "refund approval", "payout"],
  "transport-billing": ["monthly", "rides", "bus tracking", "schedule"],
  "payment-settings": ["UPI", "Razorpay", "school code", "invoice numbering", "receipt numbering"],
  "transport-fee": ["transport fee", "transport billing", "students", "routes", "ride updates", "boarded", "drop off", "bus tracking", "bus fee", "van fee", "vehicle fee", "ride fee"],

  // --- School Expenses ---
  "expenses": ["spending", "payouts", "purchases", "expenditure", "bills", "invoice"],

  // --- Notices & Support ---
  "notices": ["announcements", "circulars", "news", "board"],
  "tickets": ["helpdesk", "issues", "complaints", "support"],

  // --- System ---
  "roles": ["access control", "staff permissions"],
  "school-subscription": ["subscription", "plan", "license", "renewal"],
  "school-settings": ["configuration", "school settings", "info", "address", "profile"],
  "reports": ["analytics", "data export", "charts", "statistics"],

  // --- Teacher Specific ---
  "my-classes": ["class", "section", "grade", "classroom", "division", "subject", "syllabus", "course"],
  "my-subjects": ["subject", "course", "curriculum", "syllabus", "book"],
  "take-attendance": ["attendance", "present", "absent", "roll call"],
  "assessments": ["test", "exam", "quiz", "grade"],
  "school-exams": ["exam", "test", "quiz", "examination"],
  "homework": ["assignment", "task", "project"],
  "old-homework": ["history", "assignment", "submitted"],
  "leaves": ["time off", "vacation", "holiday"]
};
