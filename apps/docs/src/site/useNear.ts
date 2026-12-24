import { useEffect, useState, type RefObject } from "react";

/** Turns true once the element comes within `margin` of the viewport, and stays true. */
export function useNear(target: RefObject<Element | null>, margin: string) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !target.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setNear(true);
    }, { rootMargin: margin });
    observer.observe(target.current);
    return () => observer.disconnect();
  }, [near, target, margin]);
  return near;
}
