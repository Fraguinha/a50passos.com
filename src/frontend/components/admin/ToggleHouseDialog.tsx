import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ToggleLeft, ToggleRight } from "lucide-react";
import { useToggleHouse } from "@/hooks/use-api";
import { toast, toastError } from "@/hooks/use-toast";
import type { House } from "@/types/house";

interface ToggleHouseDialogProps {
  house: House;
}

export default function ToggleHouseDialog({ house }: ToggleHouseDialogProps) {
  const [open, setOpen] = useState(false);
  const toggle = useToggleHouse(house.id);

  const handleToggle = () => {
    toggle.mutate(undefined, {
      onSuccess: (updated) => {
        toast({ title: updated.available ? "Casa marcada como disponível" : "Casa marcada como arrendada" });
        setOpen(false);
      },
      onError: toastError,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {house.available ? (
          <Button variant="outline" size="sm">
            <ToggleRight aria-hidden="true" className="h-4 w-4" />
            Marcar como arrendada
          </Button>
        ) : (
          <Button variant="outline" size="sm">
            <ToggleLeft aria-hidden="true" className="h-4 w-4" />
            Marcar como disponível
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Alterar disponibilidade</DialogTitle>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Fechar</Button>
          </DialogClose>
          <Button onClick={handleToggle} disabled={toggle.isPending}>
            Alterar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
