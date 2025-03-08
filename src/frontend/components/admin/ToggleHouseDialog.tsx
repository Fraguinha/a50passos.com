import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Toggle2OffIcon, Toggle2OnIcon } from "@/components/icons";
import MutationError from "@/components/admin/MutationError";
import { useToggleHouse } from "@/hooks/use-api";
import type { House } from "@/types/house";

interface ToggleHouseDialogProps {
  house: House;
}

export default function ToggleHouseDialog({ house }: ToggleHouseDialogProps) {
  const [open, setOpen] = useState(false);
  const toggle = useToggleHouse(house.id);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    toggle.reset();
  };

  const handleToggle = () => {
    toggle.mutate(undefined, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {house.available ? (
          <Button variant="danger" className="float-right mx-1">
            <Toggle2OnIcon />
          </Button>
        ) : (
          <Button variant="success" className="float-right mx-1">
            <Toggle2OffIcon />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Alterar disponibilidade</DialogTitle>
        </DialogHeader>
        <DialogFooter>
          <MutationError error={toggle.error} />
          <DialogClose asChild>
            <Button variant="secondary">Fechar</Button>
          </DialogClose>
          <Button variant="success" onClick={handleToggle} disabled={toggle.isPending}>
            Alterar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
