import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PencilSquareIcon } from "@/components/icons";
import MutationError from "@/components/admin/MutationError";
import { useUpdateMeta } from "@/hooks/use-api";

interface EditManagedDialogProps {
  managed: number | undefined;
}

export default function EditManagedDialog({ managed }: EditManagedDialogProps) {
  const [open, setOpen] = useState(false);
  const update = useUpdateMeta();

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    update.reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("number");
    if (typeof value !== "string" || value === "") {
      setOpen(false);
      return;
    }
    update.mutate(Number(value), { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <div className="text-center">
        <DialogTrigger asChild>
          <Button variant="primary">
            <PencilSquareIcon />
          </Button>
        </DialogTrigger>
      </div>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Alterar n.º de quartos geridos</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <Input type="number" name="number" min={0} step={1} placeholder={managed === undefined ? "" : String(managed)} />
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
