// Only insert separators for standard RCPT numbers.
export function formatReceiptNumber(raw: string, deleting = false) {
  const text = raw.trim().toUpperCase();
  if (/^rcpt-\d{13}-/i.test(text)) return text;
  const compact = text.replace(/[\s-]/g, "");
  if ("RCPT".startsWith(compact) && compact.length < 4) return compact;
  const match = compact.match(/^([A-Z0-9]{0,24})RCPT(\d*)$/);
  if (!match) return text;
  const prefix = match[1] ? match[1] + "-RCPT" : "RCPT";
  const digits = match[2];
  const separator = deleting && !text.endsWith("-") ? "" : "-";
  if (!digits) return prefix + separator;
  if (digits.length < 4) return prefix + "-" + digits;
  return prefix + "-" + digits.slice(0, 4) + (digits.length === 4 ? separator : "-" + digits.slice(4));
}
