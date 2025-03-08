import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ListChecks } from "lucide-react";
import FormCheck from "@/components/admin/FormCheck";
import { useUpdateHouse } from "@/hooks/use-api";
import { toast, toastError } from "@/hooks/use-toast";
import { FEATURES } from "@/lib/constants";
import type { House } from "@/types/house";

interface EditHouseCheckboxDialogProps {
  house: House;
}

export default function EditHouseCheckboxDialog({ house }: EditHouseCheckboxDialogProps) {
  const [open, setOpen] = useState(false);
  const update = useUpdateHouse(house.id);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    update.mutate({
      suite: data.has("suite"),
      elevator: data.has("elevator"),
      dinningroom: data.has("dinningroom"),
      balcony: data.has("balcony"),
      gardin: data.has("gardin"),
    }, {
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
        <Button variant="outline" size="sm">
          <ListChecks aria-hidden="true" className="h-4 w-4" />
          Informação adicional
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
