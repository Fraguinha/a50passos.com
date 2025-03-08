import { RotateCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  onRetry: () => void;
  retrying?: boolean;
}

export default function ErrorState({ onRetry, retrying = false }: ErrorStateProps) {
  return (
    <div role="alert" className="mx-auto my-12 max-w-md rounded-lg bg-white px-6 py-10 text-center shadow-card ring-1 ring-black/5">
      <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-mint/60 text-navy">
        <WifiOff aria-hidden="true" className="h-6 w-6" />
      </span>
      <p className="text-[1.0625rem] text-gray-700">Não foi possível carregar a informação.</p>
      <Button onClick={onRetry} disabled={retrying}>
        <RotateCw aria-hidden="true" className={retrying ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
        Tentar novamente
      </Button>
    </div>
  );
}
