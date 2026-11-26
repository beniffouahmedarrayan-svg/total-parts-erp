import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function serializeData<T>(data: T): T {
  if (data === null || data === undefined) return data;
  if (typeof data === 'object') {
    if ('d' in data && 'e' in data && 's' in data && typeof (data as any).toNumber === 'function') {
      return (data as any).toNumber() as T;
    }
    if (data instanceof Date) {
      return data; // Next.js supports Date
    }
    if (Array.isArray(data)) {
      return data.map(item => serializeData(item)) as T;
    }
    const serialized: any = {};
    for (const key in data) {
      serialized[key] = serializeData((data as any)[key]);
    }
    return serialized;
  }
  return data;
}
