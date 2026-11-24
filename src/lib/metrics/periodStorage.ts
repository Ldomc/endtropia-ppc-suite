"use client";

import { VALID_PERIODS } from "./periods";
import type { PeriodKey } from "@/types/domain";

export const PERIOD_STORAGE_KEY = "endtropia_active_period";

export interface StoredPeriodConfig {
  period: PeriodKey;
  start?: string;
  end?: string;
}

export function savePeriodPreference(config: StoredPeriodConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PERIOD_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Gracefully ignore storage quota / private browsing errors
  }
}

export function loadPeriodPreference(): StoredPeriodConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PERIOD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.period === "string" && VALID_PERIODS.includes(parsed.period as PeriodKey)) {
      return {
        period: parsed.period as PeriodKey,
        start: typeof parsed.start === "string" ? parsed.start : undefined,
        end: typeof parsed.end === "string" ? parsed.end : undefined,
      };
    }
  } catch {
    // Gracefully ignore corrupt storage
  }
  return null;
}
