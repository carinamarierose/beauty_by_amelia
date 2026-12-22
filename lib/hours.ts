// Ingen database-import her – brukes også i nettleseren.
export type Hours = Record<string, { open: string; close: string } | null>;

export const DEFAULT_HOURS = { "0": null, "1": null, "2": null, "3": null, "4": null, "5": null, "6": null } as Hours;

export const parseHours = (s: Record<string, string>): Hours => { try { return JSON.parse(s.hours); } catch { return DEFAULT_HOURS; } };
