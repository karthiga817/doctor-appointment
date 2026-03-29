import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function safeFormat(dateInput: any, dateFormat: string): string {
  if (!dateInput) return "N/A";
  
  let date: Date;
  
  // Handle Firestore Timestamp objects (from Firebase Admin or client SDKs)
  if (dateInput && typeof dateInput === 'object' && (('_seconds' in dateInput) || ('seconds' in dateInput))) {
    const seconds = dateInput._seconds || dateInput.seconds;
    date = new Date(seconds * 1000);
  } else if (dateInput instanceof Date) {
    date = dateInput;
  } else {
    date = new Date(dateInput);
  }

  if (isNaN(date.getTime())) return "Invalid Date";
  
  try {
    return format(date, dateFormat);
  } catch (error) {
    return "Invalid Date";
  }
}
