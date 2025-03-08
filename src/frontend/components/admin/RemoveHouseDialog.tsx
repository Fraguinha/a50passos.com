import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TrashFillIcon } from "@/components/icons";
import MutationError from "@/components/admin/MutationError";
import { useDeleteHouse } from "@/hooks/use-api";
import type { House } from "@/types/house";

interface RemoveHouseDialogProps {
  house: House;
}

export default function RemoveHouseDialog({ house }: RemoveHouseDialogProps) {
  const [open, setOpen] = useState(false);
  const remove = useDeleteHouse(house.id);
  const navigate = useNavigate();

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    remove.reset();
  };

  const handleRemove = () => {
    remove.mutate(undefined, {
      onSuccess: () => {
        setOpen(false);
        navigate("/");
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <div className="text-center">
        <DialogTrigger asChild>
          <Button variant="danger">
            <TrashFillIcon />
          </Button>
        </DialogTrigger>
      </div>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tem a certeza que pretende apagar?</DialogTitle>
        </DialogHeader>
        <DialogBody>Esta acção é irreversível!</DialogBody>
        <DialogFooter>
          <MutationError error={remove.error} />
          <DialogClose asChild>
            <Button variant="secondary">Fechar</Button>
          </DialogClose>
          <Button variant="danger" onClick={handleRemove} disabled={remove.isPending}>
            Apagar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
