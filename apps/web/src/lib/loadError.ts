const KEY = "signstage.reloadedAt";
const WAIT_MS = 30_000;

/** True when the browser could not fetch a page's code (Chrome, Firefox and Safari word it differently). */
export const isLoadError = (error: unknown): boolean =>
  error instanceof Error && /dynamically imported module|importing a module script failed|unable to preload/i.test(error.message);

/** Reloads by itself at most once in 30 s, so a page that stays broken never loops. */
export function reloadOnce(store: Pick<Storage, "getItem" | "setItem">, reload: () => void, now = Date.now()): void {
  if (now - Number(store.getItem(KEY) ?? 0) < WAIT_MS) return;
  store.setItem(KEY, String(now));
  reload();
}
