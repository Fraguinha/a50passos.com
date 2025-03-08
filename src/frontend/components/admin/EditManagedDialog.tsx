import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Pencil } from "lucide-react";
import { useUpdateMeta } from "@/hooks/use-api";
import { toast, toastError } from "@/hooks/use-toast";

interface EditManagedDialogProps {
  managed: number | undefined;
}

export default function EditManagedDialog({ managed }: EditManagedDialogProps) {
  const [open, setOpen] = useState(false);
  const update = useUpdateMeta();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("number");
    if (typeof value !== "string" || value === "" || Number(value) === managed) {
      setOpen(false);
      return;
    }
    update.mutate(Number(value), {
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
        <Button variant="outline" size="sm" aria-label="Alterar n.º de quartos geridos">
          <Pencil aria-hidden="true" className="h-4 w-4" />
          Quartos geridos
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Alterar n.º de quartos geridos</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <Input type="number" name="number" aria-label="N.º de quartos geridos" min={0} step={1} defaultValue={managed} />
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
