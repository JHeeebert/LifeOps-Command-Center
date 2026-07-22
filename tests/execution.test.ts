import { describe, expect, it } from "vitest";
import { createSyntheticSeed } from "@/data/synthetic-seed";
import {
  capacityUsed,
  findCommitmentConflicts,
  isCompleted,
  isRecurringDue,
  missingScheduleData,
  overdueItems,
  toggleCompletion,
  weeklyConsistency,
  weekdayForDate,
} from "@/lib/execution";

const today = "2026-07-21";

describe("recurring execution", () => {
  it("makes daily work due every day", () => {
    const state = createSyntheticSeed(today);
    const item = state.items.find((entry) => entry.id === "riley-reading-reset")!;
    expect(isRecurringDue(item, today)).toBe(true);
    expect(isRecurringDue(item, "2026-07-22")).toBe(true);
  });

  it("makes weekly work due only on configured weekdays", () => {
    const state = createSyntheticSeed(today);
    const item = state.items.find((entry) => entry.id === "career-study-block")!;
    expect(item.recurrence?.daysOfWeek).toEqual([weekdayForDate(today)]);
    expect(isRecurringDue(item, today)).toBe(true);
    expect(isRecurringDue(item, "2026-07-22")).toBe(false);
  });
});

describe("date-scoped completion", () => {
  it("stores completion on one date without completing another date", () => {
    const state = createSyntheticSeed(today);
    const next = toggleCompletion(state, "riley-reading-reset", today);
    expect(isCompleted(next, "riley-reading-reset", today)).toBe(true);
    expect(isCompleted(next, "riley-reading-reset", "2026-07-22")).toBe(false);
  });

  it("reduces active capacity when work is completed", () => {
    const state = createSyntheticSeed(today);
    const before = capacityUsed(state, today);
    const next = toggleCompletion(state, "career-proof-block", today);
    expect(capacityUsed(next, today)).toBe(before - 3);
  });
});

describe("execution evidence", () => {
  it("detects the intentional synthetic commitment conflict", () => {
    const state = createSyntheticSeed(today);
    const conflicts = findCommitmentConflicts(state.items, today);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].first.id).toBe("career-focus-commitment");
    expect(conflicts[0].second.id).toBe("jordan-practice-commitment");
  });

  it("detects incomplete schedule data", () => {
    const state = createSyntheticSeed(today);
    expect(missingScheduleData(state.items, today).map((item) => item.id))
      .toContain("admin-school-call");
  });

  it("surfaces overdue work without treating waiting items as overdue", () => {
    const state = createSyntheticSeed(today);
    const result = overdueItems(state.items, today);
    expect(result.map((item) => item.id)).toContain("admin-form-followup");
    expect(result.every((item) => item.status !== "waiting")).toBe(true);
  });
});

describe("weekly consistency", () => {
  it("calculates synthetic recurring completion by owner across seven days", () => {
    const state = createSyntheticSeed(today);
    expect(weeklyConsistency(state, "Riley", today)).toBe(71);
    expect(weeklyConsistency(state, "Household", today)).toBe(57);
  });
});
