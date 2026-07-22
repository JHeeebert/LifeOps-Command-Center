import { describe, expect, it } from "vitest";
import { createSyntheticSeed } from "@/data/synthetic-seed";
import { loadDemoState, resetDemoState, saveDemoState, STORAGE_KEY } from "@/lib/demo-store";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

const today = "2026-07-21";

describe("synthetic demo storage", () => {
  it("loads a validated synthetic seed when storage is empty", () => {
    const state = loadDemoState(new MemoryStorage(), today);
    expect(state.items.some((item) => item.owner === "Alex")).toBe(true);
    expect(state.schemaVersion).toBe(1);
  });

  it("persists and reloads valid local state", () => {
    const storage = new MemoryStorage();
    const state = createSyntheticSeed(today);
    saveDemoState(storage, state);
    expect(loadDemoState(storage, today).items).toHaveLength(state.items.length);
  });

  it("recovers from invalid local state", () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, "{not-json");
    expect(loadDemoState(storage, today).schemaVersion).toBe(1);
  });

  it("reset replaces local changes with the current synthetic seed", () => {
    const storage = new MemoryStorage();
    const state = createSyntheticSeed(today);
    saveDemoState(storage, { ...state, items: [] });
    expect(resetDemoState(storage, today).items.length).toBeGreaterThan(0);
  });
});
