import { z } from "zod";

export const pillarIds = ["family", "career", "home", "admin", "archive"] as const;
export const owners = ["Alex", "Jordan", "Riley", "Household"] as const;
export const statuses = ["inbox", "next", "scheduled", "waiting", "done", "archived"] as const;
export const priorities = ["top3", "high", "normal", "low"] as const;
export const workKinds = ["task", "commitment", "recurring", "decision"] as const;

export const PillarIdSchema = z.enum(pillarIds);
export const OwnerSchema = z.enum(owners);
export const StatusSchema = z.enum(statuses);
export const PrioritySchema = z.enum(priorities);
export const WorkKindSchema = z.enum(workKinds);

export const RecurrenceSchema = z.object({
  frequency: z.enum(["daily", "weekly"]),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).max(7).default([]),
});

export const LifeOpsItemSchema = z.object({
  id: z.string().min(3).max(100),
  title: z.string().trim().min(1).max(240),
  pillar: PillarIdSchema,
  owner: OwnerSchema,
  kind: WorkKindSchema,
  status: StatusSchema,
  priority: PrioritySchema,
  capacity: z.number().int().min(1).max(3),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  scheduledTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable(),
  durationMinutes: z.number().int().positive().max(1440).nullable(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  recurrence: RecurrenceSchema.nullable(),
  notes: z.string().max(1000),
  locked: z.boolean(),
  tags: z.array(z.string().max(40)).max(12),
});

export const CompletionMapSchema = z.record(
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  z.array(z.string()),
);

export const LifeOpsStateSchema = z.object({
  schemaVersion: z.literal(1),
  timezone: z.literal("America/New_York"),
  capacityLimit: z.number().int().min(3).max(20),
  items: z.array(LifeOpsItemSchema),
  completionsByDate: CompletionMapSchema,
  updatedAt: z.string().datetime({ offset: true }),
});

export type PillarId = z.infer<typeof PillarIdSchema>;
export type Owner = z.infer<typeof OwnerSchema>;
export type LifeOpsItem = z.infer<typeof LifeOpsItemSchema>;
export type LifeOpsState = z.infer<typeof LifeOpsStateSchema>;

export function assertTopThree(items: LifeOpsItem[]) {
  const count = items.filter(
    (item) => item.priority === "top3" && !["done", "archived"].includes(item.status),
  ).length;
  if (count > 3) throw new Error("Only three active items can be in Today's top three.");
}
