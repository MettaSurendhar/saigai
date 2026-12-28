import { describe, expect, it, vi } from "vitest";
import { isLoadError, reloadOnce } from "./loadError";

describe("load errors", () => {
  it("recognises a page that could not be fetched, not other errors", () => {
    expect(isLoadError(new TypeError("Failed to fetch dynamically imported module: http://x/Home.js"))).toBe(true);
    expect(isLoadError(new TypeError("Importing a module script failed."))).toBe(true);
    expect(isLoadError(new Error("x is undefined"))).toBe(false);
  });

  it("reloads once, then waits before trying again", () => {
    const data = new Map<string, string>();
    const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
    const reload = vi.fn();
    reloadOnce(store, reload, 100_000);
    reloadOnce(store, reload, 101_000);
    expect(reload).toHaveBeenCalledTimes(1);
    reloadOnce(store, reload, 140_000);
    expect(reload).toHaveBeenCalledTimes(2);
  });
});
