import { useId } from "react";

interface FormCheckProps {
  name: string;
  label: string;
  defaultChecked?: boolean;
}

export default function FormCheck({ name, label, defaultChecked }: FormCheckProps) {
  const id = useId();
  return (
    <div className="relative mb-4 block pl-5">
      <input id={id} name={name} type="checkbox" defaultChecked={defaultChecked} className="absolute -ml-5 mt-[.3rem]" />
      <label className="mb-0" htmlFor={id}>
        {label}
      </label>
    </div>
  );
}
