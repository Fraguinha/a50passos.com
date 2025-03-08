import { useSyncExternalStore } from "react";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

const DURATION = 5000;

let toastId = 0;
let toasts: Toast[] = [];
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return toasts;
}

export function dismiss(id: string) {
  toasts = toasts.filter((t) => t.id !== id);
  emitChange();
}

export function toast({ title, description, variant = "default" }: Omit<Toast, "id">) {
  const id = String(++toastId);
  toasts = [...toasts, { id, title, description, variant }];
  emitChange();
  window.setTimeout(() => dismiss(id), DURATION);
}

export function toastError(error: Error) {
  toast({ title: "Erro", description: error.message, variant: "destructive" });
}

export function useToast() {
  const state = useSyncExternalStore(subscribe, getSnapshot);
  return { toasts: state, toast, dismiss };
}
