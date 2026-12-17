import { isValid, parseISO } from "date-fns";

export function filterDate(value: string | null) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value)) ? value : "";
}
