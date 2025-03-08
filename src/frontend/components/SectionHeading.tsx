import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: ReactNode;
  id?: string;
  eyebrow?: string;
  as?: "h1" | "h2" | "h3";
  center?: boolean;
  light?: boolean;
  accentClass?: string;
  className?: string;
}

export default function SectionHeading({ title, id, eyebrow, as: Heading = "h2", center = false, light = false, accentClass, className }: SectionHeadingProps) {
  return (
    <div className={cn("mb-8", center && "text-center", className)}>
      {eyebrow && <p className={cn("eyebrow", light && "text-white/75")}>{eyebrow}</p>}
      <Heading id={id} className={cn("mb-0", light && "text-white")}>{title}</Heading>
      <span aria-hidden="true" className={cn("accent-bar", center && "mx-auto", accentClass)} />
    </div>
  );
}
