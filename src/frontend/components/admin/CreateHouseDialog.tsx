import { useState, type FormEvent } from "react";
import { useIsMutating } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import FormCheck from "@/components/admin/FormCheck";
import PhotoPicker from "@/components/admin/PhotoPicker";
import UploadProgress from "@/components/admin/UploadProgress";
import { CREATE_HOUSE_MUTATION, useCreateHouse } from "@/hooks/use-api";
import { photoPayload, usePhotoPicker } from "@/hooks/use-photo-picker";
import { toast, toastError } from "@/hooks/use-toast";
import { APARTMENT, FEATURES, ROOM } from "@/lib/constants";

function text(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

export default function CreateHouseDialog() {
  const [open, setOpen] = useState(false);
  const pending = useIsMutating({ mutationKey: CREATE_HOUSE_MUTATION }) > 0;

  const handleOpenChange = (value: boolean) => {
    if (pending) return;
    setOpen(value);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="teal" size="sm">
          <Plus aria-hidden="true" className="h-4 w-4" />
          Adicionar casa
        </Button>
      </DialogTrigger>
      <DialogContent>
        <CreateHouseForm onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

interface CreateHouseFormProps {
  onDone: () => void;
}

function CreateHouseForm({ onDone }: CreateHouseFormProps) {
  const create = useCreateHouse();
  const photos = usePhotoPicker(() => []);
  const [progress, setProgress] = useState(0);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (photos.items.length === 0) return;
    const data = new FormData(event.currentTarget);
    setProgress(0);
    create.mutate({
      house: {
        id: text(data, "id"),
        type: Number(text(data, "type")) === APARTMENT ? APARTMENT : ROOM,
        title: text(data, "title"),
        address: text(data, "address"),
        description: text(data, "description"),
        tip: text(data, "tip"),
        wc: Number(text(data, "wc")),
        suite: data.has("suite"),
        elevator: data.has("elevator"),
        dinningroom: data.has("dinningroom"),
        balcony: data.has("balcony"),
        gardin: data.has("gardin"),
      },
      photos: photoPayload(photos.items).files,
      onProgress: setProgress,
    }, {
      onSuccess: (house) => {
        toast({ title: "Casa publicada", description: house.title });
        onDone();
      },
      onError: toastError,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>Adicionar Casa</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <fieldset disabled={create.isPending}>
          <div className="mb-4">
            <Label htmlFor="house-id">ID *</Label>
            <Input id="house-id" name="id" type="text" placeholder="Referência" autoComplete="off" required />
          </div>
          <div className="mb-4">
            <Label htmlFor="house-title">Titulo *</Label>
            <Input id="house-title" name="title" type="text" placeholder="Titulo (max 30 char)" maxLength={30} autoComplete="off" required />
          </div>
          <div className="mb-4">
            <Label htmlFor="house-address">Morada *</Label>
            <Input id="house-address" name="address" type="text" placeholder="Morada" autoComplete="off" required />
          </div>
          <div className="mb-4">
            <Label htmlFor="house-description">Descrição</Label>
            <Textarea id="house-description" name="description" placeholder="Descrição longa do imóvel" required />
          </div>
          <div className="mb-4">
            <Label htmlFor="house-tip">Tooltip</Label>
            <Input id="house-tip" name="tip" type="text" placeholder="Descrição curta do imóvel (max 30 char)" maxLength={30} autoComplete="off" />
          </div>
          <div className="mb-4">
            <Label htmlFor="house-wc">WC *</Label>
            <Input id="house-wc" name="wc" type="number" min={1} defaultValue={1} required />
          </div>
          <div className="mb-4">
            <Label htmlFor="house-type">Tipo *</Label>
            <select id="house-type" name="type" className="form-control" required defaultValue={String(ROOM)}>
              <option value={ROOM}>Quarto</option>
              <option value={APARTMENT}>Apartamento</option>
            </select>
          </div>
          <small className="mt-1 block text-gray-600">* Campos obrigatórios</small>
          <hr />
          {FEATURES.map((feature) => (
            <FormCheck key={feature.key} name={feature.key} label={feature.label} />
          ))}
        </fieldset>
        <hr />
        <h6>Fotos *</h6>
        <PhotoPicker
          items={photos.items}
          onAdd={photos.add}
          onRemove={photos.remove}
          onMove={photos.move}
          disabled={create.isPending}
        />
        {create.isPending && <UploadProgress percent={progress} />}
        <small className="mt-3 block text-center text-gray-600">A casa apenas será criada se tiver pelo menos uma foto</small>
      </DialogBody>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="secondary" disabled={create.isPending}>Fechar</Button>
        </DialogClose>
        <Button type="submit" disabled={create.isPending || photos.items.length === 0}>
          {create.isPending ? "A publicar…" : "Publicar"}
        </Button>
      </DialogFooter>
    </form>
  );
}
