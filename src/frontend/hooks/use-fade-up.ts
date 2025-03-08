import { useEffect, useRef, useState } from "react";

export type FadeUpAnchor = "top-bottom" | "center-bottom";

const OFFSET = 120;

export function useFadeUp<T extends Element>(anchor: FadeUpAnchor) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const threshold = anchor === "center-bottom" ? 0.5 : 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
            setVisible(true);
          } else if (entry.boundingClientRect.top > 0) {
            setVisible(false);
          }
        }
      },
      { rootMargin: `0px 0px -${OFFSET}px 0px`, threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [anchor]);

  return { ref, visible };
}
