import { useCallback, useEffect, useState } from "react";

export type Mode = "light" | "dark";
const KEY = "signstage.mode";

const current = (): Mode => (document.documentElement.dataset.mode === "dark" ? "dark" : "light");

/**
 * Lets the new theme spread as a circle from the button that was pressed. Changes at once when
 * the browser cannot animate it or the person prefers less motion.
 */
function spread(change: () => void, from?: Element) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!from || calm || !document.startViewTransition) return change();
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const transition = document.startViewTransition(change);
  transition.ready
    .then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      ),
    )
    .catch(() => undefined); // Skipped, for example by a second quick press: the theme has still changed.
}

/** Light or dark, saved per device. index.html applies it before first paint. */
export function useTheme() {
  const [mode, setMode] = useState<Mode>(current);

  useEffect(() => {
    const observer = new MutationObserver(() => setMode(current()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    return () => observer.disconnect();
  }, []);

  const toggle = useCallback((from?: Element) => {
    const next: Mode = current() === "dark" ? "light" : "dark";
    spread(() => { document.documentElement.dataset.mode = next; }, from);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  }, []);

  return { mode, toggle };
}
