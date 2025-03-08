import type { ReactNode } from "react";
import { useFadeUp, type FadeUpAnchor } from "@/hooks/use-fade-up";
import { cn } from "@/lib/utils";

interface FadeUpProps {
  anchor: FadeUpAnchor;
  className?: string;
  children: ReactNode;
}

export default function FadeUp({ anchor, className, children }: FadeUpProps) {
  const { ref, visible } = useFadeUp<HTMLDivElement>(anchor);
  return (
    <div ref={ref}>
      <div
        className={cn(
          "[transition:opacity_750ms_cubic-bezier(.55,.055,.675,.19),transform_750ms_cubic-bezier(.55,.055,.675,.19)]",
          visible ? "translate-y-0 opacity-100" : "translate-y-[100px] opacity-0",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
