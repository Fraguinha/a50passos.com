import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Check2SquareIcon } from "@/components/icons";
import FormCheck from "@/components/admin/FormCheck";
import MutationError from "@/components/admin/MutationError";
import { useUpdateHouse } from "@/hooks/use-api";
import { FEATURES } from "@/lib/constants";
import type { House } from "@/types/house";

interface EditHouseCheckboxDialogProps {
  house: House;
}

export default function EditHouseCheckboxDialog({ house }: EditHouseCheckboxDialogProps) {
  const [open, setOpen] = useState(false);
  const update = useUpdateHouse(house.id);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    update.reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    update.mutate({
      suite: data.has("suite"),
      elevator: data.has("elevator"),
      dinningroom: data.has("dinningroom"),
      balcony: data.has("balcony"),
      gardin: data.has("gardin"),
    }, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="primary" className="float-right mx-1">
          <Check2SquareIcon />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Alterar Informação</DialogTitle>
          </DialogHeader>
          <DialogBody>
            {FEATURES.map((feature) => (
              <FormCheck key={feature.key} name={feature.key} label={feature.label} defaultChecked={house[feature.key]} />
            ))}
          </DialogBody>
          <DialogFooter>
            <MutationError error={update.error} />
            <DialogClose asChild>
              <Button variant="secondary">Fechar</Button>
            </DialogClose>
            <Button type="submit" variant="success" disabled={update.isPending}>
              Alterar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
