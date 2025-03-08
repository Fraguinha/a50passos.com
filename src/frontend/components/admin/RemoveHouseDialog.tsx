import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Trash2 } from "lucide-react";
import { useDeleteHouse } from "@/hooks/use-api";
import { toast, toastError } from "@/hooks/use-toast";
import type { House } from "@/types/house";

interface RemoveHouseDialogProps {
  house: House;
}

export default function RemoveHouseDialog({ house }: RemoveHouseDialogProps) {
  const [open, setOpen] = useState(false);
  const remove = useDeleteHouse(house.id);
  const navigate = useNavigate();

  const handleRemove = () => {
    remove.mutate(undefined, {
      onSuccess: () => {
        toast({ title: "Casa apagada", description: house.title });
        setOpen(false);
        navigate("/");
      },
      onError: toastError,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="danger" size="sm" aria-label="Apagar casa">
          <Trash2 aria-hidden="true" className="h-4 w-4" />
          Apagar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tem a certeza que pretende apagar?</DialogTitle>
        </DialogHeader>
        <DialogBody>Esta acção é irreversível!</DialogBody>
        <DialogFooter>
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
