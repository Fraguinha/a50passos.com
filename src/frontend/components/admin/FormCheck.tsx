import { useId } from "react";

interface FormCheckProps {
  name: string;
  label: string;
  defaultChecked?: boolean;
}

export default function FormCheck({ name, label, defaultChecked }: FormCheckProps) {
  const id = useId();
  return (
    <div className="mb-3 flex items-center gap-3">
      <input id={id} name={name} type="checkbox" defaultChecked={defaultChecked} className="h-[1.125rem] w-[1.125rem] shrink-0 cursor-pointer accent-teal" />
      <label className="mb-0 cursor-pointer font-medium text-navy" htmlFor={id}>
        {label}
      </label>
    </div>
  );
}
