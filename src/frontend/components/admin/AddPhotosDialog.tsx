import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { CameraFillIcon } from "@/components/icons";
import MutationError from "@/components/admin/MutationError";
import { useClearPhotos, usePhotos, useUploadPhotos } from "@/hooks/use-api";
import { temporaryImageUrl } from "@/lib/utils";

export default function AddPhotosDialog() {
  const [open, setOpen] = useState(false);
  const files = useRef<HTMLInputElement>(null);
  const photos = usePhotos(true);
  const upload = useUploadPhotos();
  const clear = useClearPhotos();
  const count = photos.data?.count ?? 0;

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    upload.reset();
    clear.reset();
  };

  const handleUpload = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selected = files.current?.files;
    if (!selected || selected.length === 0) return;
    upload.mutate(selected, { onSuccess: () => setOpen(false) });
  };

  const handleClear = () => {
    clear.mutate(undefined, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <div className="text-center">
        <DialogTrigger asChild>
          <Button variant="success">
            <strong>+</strong> <CameraFillIcon />
          </Button>
        </DialogTrigger>
      </div>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar Fotos</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <form onSubmit={handleUpload}>
            {count > 0 && (
              <div className="row">
                {Array.from({ length: count }, (_, index) => (
                  <div key={index} className="relative mt-6 w-full px-[15px] md:max-w-[25%] md:flex-[0_0_25%]">
                    <div className="bg-white">
                      <img
                        src={temporaryImageUrl(index + 1, photos.dataUpdatedAt)}
                        alt={`photo${index + 1}`}
                        className="h-[200px] w-full max-w-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <hr />
            <Input ref={files} type="file" name="photos" multiple required />
            <hr />
            <div className="text-center">
              <Button type="submit" variant="primary" className="block w-full" disabled={upload.isPending}>
                Upload fotos
              </Button>
            </div>
          </form>
        </DialogBody>
        <DialogFooter>
          <MutationError error={upload.error ?? clear.error} />
          <DialogClose asChild>
            <Button variant="secondary">Fechar</Button>
          </DialogClose>
          <Button variant="warning" onClick={handleClear} disabled={clear.isPending}>
            Limpar Fotos
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
