interface UploadProgressProps {
  percent: number;
}

export default function UploadProgress({ percent }: UploadProgressProps) {
  return (
    <div className="mt-4">
      <div
        role="progressbar"
        aria-label="Progresso do envio"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2 w-full overflow-hidden rounded-full bg-gray-200"
      >
        <div className="h-full rounded-full bg-teal transition-[width] duration-150" style={{ width: `${percent}%` }} />
      </div>
      <small className="mt-1 block text-center text-gray-600">
        {percent < 100 ? `A enviar fotos… ${percent}%` : "A processar fotos…"}
      </small>
    </div>
  );
}
