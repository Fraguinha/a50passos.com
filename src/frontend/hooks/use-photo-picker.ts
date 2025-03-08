import { useEffect, useRef, useState } from "react";
import { toast } from "@/hooks/use-toast";
import type { PhotoOrderItem } from "@/types/house";

export const MAX_PHOTOS = 50;

export type PhotoItem = { key: string; preview: string } & ({ existing: number } | { file: File });

export function usePhotoPicker(initial: () => PhotoItem[]) {
  const [items, setItems] = useState(initial);
  const nextKey = useRef(0);
  const objectUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  const add = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const room = MAX_PHOTOS - items.length;
    const selected = Array.from(files).slice(0, Math.max(room, 0));
    if (selected.length < files.length) {
      toast({ title: `Máximo de ${MAX_PHOTOS} fotos`, variant: "destructive" });
    }
    const added = selected.map((file) => {
      const preview = URL.createObjectURL(file);
      objectUrls.current.add(preview);
      return { key: `new-${nextKey.current++}`, preview, file };
    });
    setItems((current) => [...current, ...added]);
  };

  const remove = (index: number) => {
    const item = items[index];
    if (item && "file" in item) {
      URL.revokeObjectURL(item.preview);
      objectUrls.current.delete(item.preview);
    }
    setItems((current) => current.filter((_, i) => i !== index));
  };

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return;
    setItems((current) => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      if (item) next.splice(to, 0, item);
      return next;
    });
  };

  return { items, add, remove, move };
}

export function photoPayload(items: PhotoItem[]): { order: PhotoOrderItem[]; files: File[] } {
  const files: File[] = [];
  const order = items.map((item): PhotoOrderItem => {
    if ("existing" in item) return { existing: item.existing };
    files.push(item.file);
    return { new: files.length - 1 };
  });
  return { order, files };
}
