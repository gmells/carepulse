import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const parseStringify = <T>(value: T): T => {
  return JSON.parse(JSON.stringify(value)) as T;
};
export const convertFileToUrl = (file: File) => URL.createObjectURL(file);

// FORMAT DATE TIME
// timeZone defaults to the runtime's zone; pass the user's zone when
// formatting on the server (e.g. for SMS text).
export const formatDateTime = (dateString: Date | string, timeZone?: string) => {
  const date = new Date(dateString);
  const format = (options: Intl.DateTimeFormatOptions) =>
    date.toLocaleString("en-US", { ...options, ...(timeZone && { timeZone }) });

  return {
    // e.g. "Oct 25, 2023, 8:30 AM"
    dateTime: format({ month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "numeric", hour12: true }),
    // e.g. "Mon, 10/25/2023"
    dateDay: format({ weekday: "short", year: "numeric", month: "2-digit", day: "2-digit" }),
    // e.g. "Oct 25, 2023"
    dateOnly: format({ month: "short", year: "numeric", day: "numeric" }),
    // e.g. "8:30 AM"
    timeOnly: format({ hour: "numeric", minute: "numeric", hour12: true }),
  };
};
