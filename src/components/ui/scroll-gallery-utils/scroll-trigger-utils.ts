export function isWindowScroller(scroller: Element | Window): scroller is Window {
  return typeof window !== "undefined" && scroller === window;
}

export function observeWindowResize(onResize: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  let rafId: number | null = null;
  const handleResize = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
    rafId = requestAnimationFrame(() => {
      rafId = null;
      onResize();
    });
  };
  window.addEventListener("resize", handleResize, { passive: true });
  return () => {
    window.removeEventListener("resize", handleResize);
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
  };
}

export function waitForScrollerReady(
  scroller: Element | Window,
): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      if (isWindowScroller(scroller)) {
        resolve();
        return;
      }
      requestAnimationFrame(() => resolve());
    });
  });
}
