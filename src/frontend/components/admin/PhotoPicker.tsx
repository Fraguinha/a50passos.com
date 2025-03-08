import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChevronLeftIcon, ChevronRightIcon, XLgIcon } from "@/components/icons";
import { MAX_PHOTOS, type PhotoItem } from "@/hooks/use-photo-picker";
import { cn } from "@/lib/utils";

interface PhotoPickerProps {
  items: PhotoItem[];
  onAdd: (files: FileList | null) => void;
  onRemove: (index: number) => void;
  onMove: (from: number, to: number) => void;
  disabled?: boolean;
}

const tileButtonClass =
  "flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/90 text-navy shadow-soft hover:bg-white disabled:cursor-default disabled:opacity-40";

export default function PhotoPicker({ items, onAdd, onRemove, onMove, disabled = false }: PhotoPickerProps) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState<number | null>(null);

  return (
    <div>
      {items.length > 0 ? (
        <ul className="mb-4 grid list-none grid-cols-2 gap-3 pl-0 sm:grid-cols-3">
          {items.map((item, index) => (
            <li
              key={item.key}
              draggable={!disabled}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", String(index));
                setDragging(index);
              }}
              onDragEnd={() => setDragging(null)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (dragging !== null) onMove(dragging, index);
                setDragging(null);
              }}
              className={cn(
                "relative overflow-hidden rounded-lg bg-gray-200 shadow-soft ring-1 ring-black/10",
                dragging === index && "opacity-50",
                !disabled && "cursor-move"
              )}
            >
              <img src={item.preview} alt={`Foto ${index + 1}`} draggable={false} className="aspect-[4/3] h-auto w-full object-cover" />
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-navy-deep/60 to-transparent" />
              {index === 0 && (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-teal px-2 py-0.5 text-[.6875rem] font-bold uppercase tracking-wide text-white shadow-soft">Capa</span>
              )}
              <span className="absolute right-1.5 top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-navy-deep/70 px-1.5 text-[.75rem] font-bold text-white">
                {index + 1}
              </span>
              <div className="absolute inset-x-0 bottom-1.5 flex justify-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Mover foto ${index + 1} para a esquerda`}
                  onClick={() => onMove(index, index - 1)}
                  disabled={disabled || index === 0}
                  className={tileButtonClass}
                >
                  <ChevronLeftIcon />
                </button>
                <button
                  type="button"
                  aria-label={`Remover foto ${index + 1}`}
                  onClick={() => onRemove(index)}
                  disabled={disabled}
                  className={cn(tileButtonClass, "text-danger")}
                >
                  <XLgIcon />
                </button>
                <button
                  type="button"
                  aria-label={`Mover foto ${index + 1} para a direita`}
                  onClick={() => onMove(index, index + 1)}
                  disabled={disabled || index === items.length - 1}
                  className={tileButtonClass}
                >
                  <ChevronRightIcon />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-4 flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 bg-light px-4 py-8 text-center text-gray-600">
          <ImagePlus aria-hidden="true" className="h-8 w-8 text-gray-400" />
          Nenhuma foto selecionada
        </p>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          onAdd(event.target.files);
          event.target.value = "";
        }}
      />
      <div className="text-center">
        <Button
          variant="teal"
          onClick={() => input.current?.click()}
          disabled={disabled || items.length >= MAX_PHOTOS}
        >
          <ImagePlus aria-hidden="true" className="h-4 w-4" />
          Adicionar fotos
        </Button>
        <small className="mt-2 block text-gray-600">
          {items.length} / {MAX_PHOTOS} fotos · a primeira foto é a capa
        </small>
      </div>
    </div>
  );
}
