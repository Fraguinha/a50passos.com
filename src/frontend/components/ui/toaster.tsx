import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div aria-live="polite" className="fixed right-4 top-4 z-[1100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.variant === "destructive" ? "alert" : "status"}
          className={cn(
            "overflow-hidden rounded-lg border bg-clip-padding text-[.875rem] shadow-lift animate-in fade-in-0 slide-in-from-top-5",
            t.variant === "destructive" ? "border-danger bg-danger text-white" : "border-black/10 bg-white text-body"
          )}
        >
          <div className="flex items-start justify-between gap-3 px-4 py-3">
            <div>
              <strong className={cn("block", t.variant === "destructive" ? "text-white" : "text-navy")}>{t.title}</strong>
              {t.description && <p className="mb-0 mt-1">{t.description}</p>}
            </div>
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => dismiss(t.id)}
              className="shrink-0 cursor-pointer text-[1.25rem] font-bold leading-none opacity-60 hover:opacity-100"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
