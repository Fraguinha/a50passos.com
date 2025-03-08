import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BadgeWcFillIcon } from "@/components/icons";
import MutationError from "@/components/admin/MutationError";
import { useUpdateHouse } from "@/hooks/use-api";
import type { House } from "@/types/house";

interface EditHouseWCDialogProps {
  house: House;
}

export default function EditHouseWCDialog({ house }: EditHouseWCDialogProps) {
  const [open, setOpen] = useState(false);
  const update = useUpdateHouse(house.id);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    update.reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("wc");
    if (typeof value !== "string" || value === "") {
      setOpen(false);
      return;
    }
    update.mutate({ wc: Number(value) }, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="primary" className="float-right mx-1">
          <BadgeWcFillIcon />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Alterar Nº WC</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <Input type="number" name="wc" min={0} step={1} placeholder={String(house.wc)} />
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
