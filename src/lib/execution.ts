import type { LifeOpsItem, LifeOpsState } from "@/lib/schema";

export type Conflict = { first: LifeOpsItem; second: LifeOpsItem };

export function localDateKey(date = new Date(), timeZone = "America/New_York") {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
}

export function weekdayForDate(dateKey: string) {
  return new Date(`${dateKey}T12:00:00Z`).getUTCDay();
}

export function isRecurringDue(item: LifeOpsItem, dateKey: string) {
  if (item.kind !== "recurring" || !item.recurrence) return false;
  if (item.recurrence.frequency === "daily") return true;
  return item.recurrence.daysOfWeek.includes(weekdayForDate(dateKey));
}

export function isCompleted(state: LifeOpsState, itemId: string, dateKey: string) {
  return (state.completionsByDate[dateKey] ?? []).includes(itemId);
}

export function toggleCompletion(state: LifeOpsState, itemId: string, dateKey: string): LifeOpsState {
  const current = new Set(state.completionsByDate[dateKey] ?? []);
  if (current.has(itemId)) current.delete(itemId);
  else current.add(itemId);
  return {
    ...state,
    completionsByDate: { ...state.completionsByDate, [dateKey]: [...current] },
    updatedAt: new Date().toISOString(),
  };
}

export function commitmentsForDate(items: LifeOpsItem[], dateKey: string) {
  return items
    .filter((item) => item.kind === "commitment" && item.scheduledDate === dateKey)
    .sort((a, b) => (a.scheduledTime ?? "99:99").localeCompare(b.scheduledTime ?? "99:99"));
}

function minutes(time: string) {
  const [hours, mins] = time.split(":").map(Number);
  return hours * 60 + mins;
}

export function findCommitmentConflicts(items: LifeOpsItem[], dateKey: string): Conflict[] {
  const timed = commitmentsForDate(items, dateKey).filter(
    (item) => item.scheduledTime && item.durationMinutes,
  );
  const conflicts: Conflict[] = [];
  for (let firstIndex = 0; firstIndex < timed.length; firstIndex += 1) {
    for (let secondIndex = firstIndex + 1; secondIndex < timed.length; secondIndex += 1) {
      const first = timed[firstIndex];
      const second = timed[secondIndex];
      const firstStart = minutes(first.scheduledTime!);
      const secondStart = minutes(second.scheduledTime!);
      if (secondStart < firstStart + first.durationMinutes!) conflicts.push({ first, second });
    }
  }
  return conflicts;
}

export function missingScheduleData(items: LifeOpsItem[], dateKey: string) {
  return commitmentsForDate(items, dateKey).filter(
    (item) => item.scheduledTime === null || item.durationMinutes === null,
  );
}

export function dueExecutionItems(items: LifeOpsItem[], dateKey: string) {
  return items.filter((item) => {
    if (["done", "archived", "waiting"].includes(item.status)) return false;
    if (item.kind === "commitment") return false;
    if (item.kind === "recurring") return isRecurringDue(item, dateKey);
    return item.dueDate === null || item.dueDate <= dateKey || item.priority === "top3";
  });
}

export function overdueItems(items: LifeOpsItem[], dateKey: string) {
  return items.filter((item) =>
    item.dueDate !== null
    && item.dueDate < dateKey
    && !["done", "archived", "waiting"].includes(item.status),
  );
}

export function capacityUsed(state: LifeOpsState, dateKey: string) {
  return dueExecutionItems(state.items, dateKey)
    .filter((item) => !isCompleted(state, item.id, dateKey))
    .reduce((total, item) => total + item.capacity, 0);
}

export function completionScore(state: LifeOpsState, dateKey: string) {
  const due = dueExecutionItems(state.items, dateKey);
  if (due.length === 0) return 100;
  const complete = due.filter((item) => isCompleted(state, item.id, dateKey)).length;
  return Math.round((complete / due.length) * 100);
}

export function weeklyConsistency(state: LifeOpsState, owner: LifeOpsItem["owner"], dateKey: string) {
  let dueCount = 0;
  let completeCount = 0;
  const end = new Date(`${dateKey}T12:00:00Z`);
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(end);
    date.setUTCDate(end.getUTCDate() - offset);
    const key = date.toISOString().slice(0, 10);
    const due = state.items.filter((item) => item.owner === owner && isRecurringDue(item, key));
    dueCount += due.length;
    completeCount += due.filter((item) => isCompleted(state, item.id, key)).length;
  }
  return dueCount === 0 ? 100 : Math.round((completeCount / dueCount) * 100);
}
