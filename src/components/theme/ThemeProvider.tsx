"use client";

import * as React from "react";

export type ThemeId = "light" | "dark";

const STORAGE_KEY = "theme";

function useQuiet(motion: "auto" | "full" | "reduced") {
  const [reduce, setReduce] = React.useState(false);
  React.useEffect(() => {
    if (motion !== "auto") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [motion]);
  return motion === "reduced" || (motion === "auto" && reduce);
}

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (next: ThemeId, event?: React.MouseEvent<HTMLButtonElement>) => void;
  toggleTheme: (event?: React.MouseEvent<HTMLButtonElement>) => void;
  isTransitioning: boolean;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState<ThemeId>("light");
  const [isTransitioning, setIsTransitioning] = React.useState(false);
  const isTransitioningRef = React.useRef(false);
  const quiet = useQuiet("auto");

  // Sync initial theme from DOM class set by anti-FOUC script
  React.useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === "dark") {
          document.documentElement.classList.add("dark");
          setThemeState("dark");
        } else {
          document.documentElement.classList.remove("dark");
          setThemeState("light");
        }
      } catch {
        document.documentElement.classList.remove("dark");
        setThemeState("light");
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const applyThemeImmediate = React.useCallback((next: ThemeId) => {
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
    setThemeState(next);
  }, []);

  const setTheme = React.useCallback(
    (next: ThemeId, event?: React.MouseEvent<HTMLButtonElement>) => {
      if (isTransitioningRef.current || next === theme) return;

      const supportsViewTransition =
        typeof document !== "undefined" &&
        typeof (document as Document & { startViewTransition?: unknown })
          .startViewTransition === "function";

      if (quiet || !supportsViewTransition) {
        applyThemeImmediate(next);
        return;
      }

      isTransitioningRef.current = true;
      setIsTransitioning(true);

      const rect = event?.currentTarget?.getBoundingClientRect();
      const x =
        rect && rect.width > 0
          ? rect.left + rect.width / 2
          : window.innerWidth / 2;
      const y =
        rect && rect.height > 0
          ? rect.top + rect.height / 2
          : window.innerHeight / 2;

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = (
        document as Document & {
          startViewTransition: (cb: () => void) => {
            ready: Promise<void>;
            finished: Promise<void>;
          };
        }
      ).startViewTransition(() => {
        applyThemeImmediate(next);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 420,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {
          // Ignore aborted transition
        });

      transition.finished
        .catch(() => {
          // Ignore aborted transition
        })
        .finally(() => {
          isTransitioningRef.current = false;
          setIsTransitioning(false);
        });
    },
    [applyThemeImmediate, quiet, theme]
  );

  const toggleTheme = React.useCallback(
    (event?: React.MouseEvent<HTMLButtonElement>) => {
      setTheme(theme === "light" ? "dark" : "light", event);
    },
    [setTheme, theme]
  );

  const value = React.useMemo(
    () => ({ theme, setTheme, toggleTheme, isTransitioning }),
    [theme, setTheme, toggleTheme, isTransitioning]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
