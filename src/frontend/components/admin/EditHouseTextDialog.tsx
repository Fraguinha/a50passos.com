import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Pencil } from "lucide-react";
import { useUpdateHouse } from "@/hooks/use-api";
import { toast, toastError } from "@/hooks/use-toast";
import type { House } from "@/types/house";

type TextField = "title" | "address" | "tip" | "description";

interface EditHouseTextDialogProps {
  house: House;
  field: TextField;
  name: string;
  long?: boolean;
  limit?: boolean;
}

export default function EditHouseTextDialog({ house, field, name, long = false, limit = false }: EditHouseTextDialogProps) {
  const [open, setOpen] = useState(false);
  const update = useUpdateHouse(house.id);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get(field);
    if (typeof value !== "string" || value === "" || value === house[field]) {
      setOpen(false);
      return;
    }
    update.mutate({ [field]: value }, {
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
        <Button variant="ghost" size="icon" aria-label={`Alterar ${name}`} className="h-8 w-8 align-middle text-gray-700">
          <Pencil aria-hidden="true" className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Alterar {name}</DialogTitle>
          </DialogHeader>
          <DialogBody>
            {long ? (
              <Textarea name={field} aria-label={name} defaultValue={house[field]} rows={8} required />
            ) : (
              <Input type="text" name={field} aria-label={name} defaultValue={house[field]} maxLength={limit ? 30 : undefined} autoComplete="off" required />
            )}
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
