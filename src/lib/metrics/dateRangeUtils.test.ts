import test from "node:test";
import assert from "node:assert/strict";
import {
  compute12MonthOptions,
  computeDateShortcuts,
  computeQuarterOptions,
  countDays,
  formatRangeText,
  parseIsoDate,
  toIsoDate,
} from "./dateRangeUtils.ts";

test("toIsoDate formats local date correctly", () => {
  const d = new Date(2026, 10, 19);
  assert.equal(toIsoDate(d), "2026-11-19");
});

test("parseIsoDate parses YYYY-MM-DD correctly", () => {
  const d = parseIsoDate("2026-11-19");
  assert.ok(d);
  assert.equal(d.getFullYear(), 2026);
  assert.equal(d.getMonth(), 10);
  assert.equal(d.getDate(), 19);
});

test("parseIsoDate returns null on invalid or empty string", () => {
  assert.equal(parseIsoDate(""), null);
  assert.equal(parseIsoDate(null), null);
  assert.equal(parseIsoDate("invalid"), null);
});

test("countDays calculates exact inclusive calendar days", () => {
  const start = new Date(2026, 10, 1);
  const end = new Date(2026, 10, 19);
  assert.equal(countDays(start, end), 19);

  const singleDay = new Date(2026, 10, 19);
  assert.equal(countDays(singleDay, singleDay), 1);
});

test("formatRangeText formats Spanish date range accurately", () => {
  const start = new Date(2026, 10, 1);
  const end = new Date(2026, 10, 19);
  assert.equal(formatRangeText(start, end), "1 nov – 19 nov 2026");

  const singleDay = new Date(2026, 10, 19);
  assert.equal(formatRangeText(singleDay, singleDay), "19 nov 2026");

  const crossYearStart = new Date(2025, 11, 20);
  const crossYearEnd = new Date(2026, 0, 10);
  assert.equal(formatRangeText(crossYearStart, crossYearEnd), "20 dic 2025 – 10 ene 2026");
});

test("computeDateShortcuts returns 6 presets and 4 months", () => {
  const fixedNow = new Date(2026, 10, 19);
  const { presets, months } = computeDateShortcuts(fixedNow);

  assert.equal(presets.length, 6);
  assert.equal(months.length, 4);

  const d7 = presets.find((p) => p.label === "Últimos 7 días");
  assert.ok(d7);
  assert.equal(countDays(d7.s, d7.e), 7);

  const d30 = presets.find((p) => p.label === "Últimos 30 días");
  assert.ok(d30);
  assert.equal(countDays(d30.s, d30.e), 30);

  const d90 = presets.find((p) => p.label === "Últimos 90 días");
  assert.ok(d90);
  assert.equal(countDays(d90.s, d90.e), 90);

  // Month 0 should be current month
  assert.equal(months[0]?.isCurrent, true);
});

test("computeQuarterOptions returns 4 quarters with accurate boundaries", () => {
  const fixedNow = new Date(2026, 10, 19); // 19 Nov 2026 (4T)
  const quarters = computeQuarterOptions(2026, fixedNow);

  assert.equal(quarters.length, 4);
  assert.equal(quarters[0]?.label, "1T");
  assert.equal(quarters[0]?.isFuture, false);
  assert.equal(quarters[0]?.isCurrent, false);

  assert.equal(quarters[3]?.label, "4T");
  assert.equal(quarters[3]?.isCurrent, true);
  // 4T capped at today
  assert.equal(toIsoDate(quarters[3]!.e), "2026-11-19");
});

test("compute12MonthOptions returns 12 months with Ene..Dic labels", () => {
  const fixedNow = new Date(2026, 10, 19); // November (index 10)
  const months = compute12MonthOptions(2026, fixedNow);

  assert.equal(months.length, 12);
  assert.equal(months[0]?.label, "Ene");
  assert.equal(months[10]?.label, "Nov");
  assert.equal(months[10]?.isCurrent, true);
  assert.equal(toIsoDate(months[10]!.e), "2026-11-19"); // capped at today

  assert.equal(months[11]?.label, "Dic");
  assert.equal(months[11]?.isFuture, true);
});
