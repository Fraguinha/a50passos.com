import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PencilSquareIcon } from "@/components/icons";
import MutationError from "@/components/admin/MutationError";
import { useUpdateHouse } from "@/hooks/use-api";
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

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    update.reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get(field);
    if (typeof value !== "string" || value === "") {
      setOpen(false);
      return;
    }
    update.mutate({ [field]: value }, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button type="button" className="cursor-pointer text-[#007bff] hover:text-[#0056b3]">
          <PencilSquareIcon />
        </button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Alterar {name}</DialogTitle>
          </DialogHeader>
          <DialogBody>
            {long ? (
              <Textarea name={field} placeholder={house[field]} required />
            ) : (
              <Input type="text" name={field} placeholder={house[field]} maxLength={limit ? 30 : undefined} autoComplete="off" required />
            )}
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
