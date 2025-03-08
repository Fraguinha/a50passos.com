import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Bath } from "lucide-react";
import { useUpdateHouse } from "@/hooks/use-api";
import { toast, toastError } from "@/hooks/use-toast";
import type { House } from "@/types/house";

interface EditHouseWCDialogProps {
  house: House;
}

export default function EditHouseWCDialog({ house }: EditHouseWCDialogProps) {
  const [open, setOpen] = useState(false);
  const update = useUpdateHouse(house.id);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("wc");
    if (typeof value !== "string" || value === "" || Number(value) === house.wc) {
      setOpen(false);
      return;
    }
    update.mutate({ wc: Number(value) }, {
      onSuccess: () => {
        toast({ title: "Alterações guardadas" });
        setOpen(false);
      },
      onError: toastError,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label="Alterar número de casas de banho">
          <Bath aria-hidden="true" className="h-4 w-4" />
          Casas de banho
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Alterar Nº WC</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <Input type="number" name="wc" aria-label="Nº WC" min={0} step={1} defaultValue={house.wc} />
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Fechar</Button>
            </DialogClose>
            <Button type="submit" disabled={update.isPending}>
              Alterar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
