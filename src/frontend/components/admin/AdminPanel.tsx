import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminPanelProps {
  className?: string;
  children: ReactNode;
}

export default function AdminPanel({ className, children }: AdminPanelProps) {
  return (
    <section aria-labelledby="admin-heading" className={cn("rounded-lg border border-dashed border-navy/25 bg-white p-4 shadow-soft", className)}>
      <h2 id="admin-heading" className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-gray-700">
        <ShieldCheck aria-hidden="true" className="h-4 w-4 text-teal" />
        Administração
      </h2>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}
