import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { HouseFillIcon } from "@/components/icons";
import FormCheck from "@/components/admin/FormCheck";
import MutationError from "@/components/admin/MutationError";
import { useCreateHouse } from "@/hooks/use-api";
import { APARTMENT, FEATURES, ROOM } from "@/lib/constants";

function text(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

export default function CreateHouseDialog() {
  const [open, setOpen] = useState(false);
  const create = useCreateHouse();

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    create.reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    create.mutate({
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
    }, {
      onSuccess: () => {
        form.reset();
        setOpen(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <div className="text-center">
        <DialogTrigger asChild>
          <Button variant="success" className="mx-1">
            <strong>+</strong> <HouseFillIcon />
          </Button>
        </DialogTrigger>
      </div>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Adicionar Casa</DialogTitle>
          </DialogHeader>
          <DialogBody>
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
            <small className="mt-1 block text-center text-gray-600">A casa apenas será criada se tiver pelo menos uma foto</small>
          </DialogBody>
          <DialogFooter>
            <MutationError error={create.error} />
            <DialogClose asChild>
              <Button variant="secondary">Fechar</Button>
            </DialogClose>
            <Button type="submit" variant="success" disabled={create.isPending}>
              Publicar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
