import { createSyntheticSeed } from "@/data/synthetic-seed";
import { localDateKey } from "@/lib/execution";
import { LifeOpsStateSchema, type LifeOpsState } from "@/lib/schema";

export const STORAGE_KEY = "lifeops-command-center-demo-v2";

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function loadDemoState(storage: StorageLike, today = localDateKey()): LifeOpsState {
  const stored = storage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return LifeOpsStateSchema.parse(JSON.parse(stored));
    } catch {
      storage.removeItem(STORAGE_KEY);
    }
  }
  const seed = createSyntheticSeed(today);
  storage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

export function saveDemoState(storage: StorageLike, state: LifeOpsState) {
  const validated = LifeOpsStateSchema.parse(state);
  storage.setItem(STORAGE_KEY, JSON.stringify(validated));
}

export function resetDemoState(storage: StorageLike, today = localDateKey()) {
  const seed = createSyntheticSeed(today);
  storage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}
