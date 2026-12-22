// Ingen database-import her – brukes også i nettleseren.
export type Hours = Record<string, { open: string; close: string } | null>;

export const DEFAULT_HOURS = {
  "1": { open: "10:00", close: "20:00" },
  "2": { open: "10:00", close: "20:00" },
  "3": { open: "10:00", close: "20:00" },
  "4": { open: "10:00", close: "20:00" },
  "5": { open: "10:00", close: "18:00" },
  "6": { open: "10:00", close: "16:00" },
  "0": null,
} as Hours;

export const parseHours = (s: Record<string, string>): Hours => { try { return JSON.parse(s.hours); } catch { return DEFAULT_HOURS; } };
