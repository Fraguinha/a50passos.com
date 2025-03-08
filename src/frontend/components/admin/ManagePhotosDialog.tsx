import { useState } from "react";
import { useIsMutating } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Camera } from "lucide-react";
import PhotoPicker from "@/components/admin/PhotoPicker";
import UploadProgress from "@/components/admin/UploadProgress";
import { housePhotosMutation, useUpdateHousePhotos } from "@/hooks/use-api";
import { photoPayload, usePhotoPicker } from "@/hooks/use-photo-picker";
import { toast, toastError } from "@/hooks/use-toast";
import { houseImageUrl } from "@/lib/utils";
import type { House } from "@/types/house";

interface ManagePhotosDialogProps {
  house: House;
}

export default function ManagePhotosDialog({ house }: ManagePhotosDialogProps) {
  const [open, setOpen] = useState(false);
  const pending = useIsMutating({ mutationKey: housePhotosMutation(house.id) }) > 0;

  const handleOpenChange = (value: boolean) => {
    if (pending) return;
    setOpen(value);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label="Gerir fotos">
          <Camera aria-hidden="true" className="h-4 w-4" />
          Fotos
        </Button>
      </DialogTrigger>
      <DialogContent>
        <ManagePhotosForm house={house} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

interface ManagePhotosFormProps {
  house: House;
  onDone: () => void;
}

function ManagePhotosForm({ house, onDone }: ManagePhotosFormProps) {
  const update = useUpdateHousePhotos(house.id);
  const photos = usePhotoPicker(() =>
    Array.from({ length: house.photos }, (_, index) => ({
      key: `existing-${index + 1}`,
      preview: houseImageUrl(house, index + 1, "thumb"),
      existing: index + 1,
    }))
  );
  const [progress, setProgress] = useState(0);

  const handleSave = () => {
    if (photos.items.length === 0) return;
    const { order, files } = photoPayload(photos.items);
    setProgress(0);
    update.mutate({ order, photos: files, onProgress: setProgress }, {
      onSuccess: () => {
        toast({ title: "Fotos guardadas" });
        onDone();
      },
      onError: toastError,
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Gerir Fotos</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <PhotoPicker
          items={photos.items}
          onAdd={photos.add}
          onRemove={photos.remove}
          onMove={photos.move}
          disabled={update.isPending}
        />
        {update.isPending && <UploadProgress percent={progress} />}
        {photos.items.length === 0 && (
          <small className="mt-3 block text-center text-danger">A casa tem de ter pelo menos uma foto</small>
        )}
      </DialogBody>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="secondary" disabled={update.isPending}>Fechar</Button>
        </DialogClose>
        <Button onClick={handleSave} disabled={update.isPending || photos.items.length === 0}>
          {update.isPending ? "A guardar…" : "Guardar"}
        </Button>
      </DialogFooter>
    </>
  );
}
