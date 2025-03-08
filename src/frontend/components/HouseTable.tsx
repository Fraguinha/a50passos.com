import { FEATURES } from "@/lib/constants";
import type { House } from "@/types/house";

interface HouseTableProps {
  house: House;
}

const cellClass = "border border-gray-300 p-3 align-top";

export default function HouseTable({ house }: HouseTableProps) {
  const rows = [
    { label: "Casas de banho", value: String(house.wc) },
    ...FEATURES.map((feature) => ({ label: feature.label, value: house[feature.key] ? "Sim" : "Não" })),
  ];

  return (
    <table className="mb-4 w-full border border-gray-300 text-body">
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="odd:bg-black/5">
            <td className={cellClass}>{row.label}</td>
            <td className={cellClass}>{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
