import { ArrowUpDown, Bath, BedDouble, Check, Fence, Sun, UtensilsCrossed, X, type LucideIcon } from "lucide-react";
import { FEATURES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { House, HouseFeatures as Features } from "@/types/house";

const ICONS: Record<keyof Features, LucideIcon> = {
  suite: BedDouble,
  elevator: ArrowUpDown,
  dinningroom: UtensilsCrossed,
  balcony: Fence,
  gardin: Sun,
};

interface HouseFeaturesProps {
  house: House;
  className?: string;
}

export function HouseFeatureIcons({ house, className }: HouseFeaturesProps) {
  const present = FEATURES.filter((feature) => house[feature.key]);

  return (
    <ul className={cn("mb-0 flex list-none flex-wrap items-center gap-1 pl-0", className)}>
      <li
        title={`Casas de banho: ${house.wc}`}
        className="inline-flex h-7 items-center gap-1 rounded-full bg-light px-2 text-sm font-semibold text-navy ring-1 ring-black/5"
      >
        <Bath aria-hidden="true" className="h-4 w-4 text-teal" />
        {house.wc}
        <span className="sr-only">{house.wc === 1 ? "casa de banho" : "casas de banho"}</span>
      </li>
      {present.map((feature) => {
        const Icon = ICONS[feature.key];
        return (
          <li
            key={feature.key}
            title={feature.label}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-light text-teal ring-1 ring-black/5"
          >
            <Icon aria-hidden="true" className="h-4 w-4" />
            <span className="sr-only">{feature.label}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function HouseFeatureGrid({ house, className }: HouseFeaturesProps) {
  return (
    <ul className={cn("mb-0 grid list-none grid-cols-2 gap-2.5 pl-0 sm:grid-cols-3 sm:gap-3", className)}>
      <li className="flex items-center gap-2.5 rounded-lg bg-white p-3 shadow-soft ring-1 ring-black/5 sm:gap-3 sm:p-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal/15 text-teal sm:h-10 sm:w-10">
          <Bath aria-hidden="true" className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-navy sm:text-[.9375rem]">Casas de banho</span>
        <span className="text-lg font-bold text-navy">{house.wc}</span>
      </li>
      {FEATURES.map((feature) => {
        const Icon = ICONS[feature.key];
        const value = house[feature.key];
        return (
          <li
            key={feature.key}
            className={cn(
              "flex items-center gap-2.5 rounded-lg p-3 ring-1 sm:gap-3 sm:p-4",
              value ? "bg-white shadow-soft ring-black/5" : "bg-transparent ring-black/10"
            )}
          >
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10",
                value ? "bg-teal/15 text-teal" : "bg-gray-200 text-gray-600"
              )}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
            </span>
            <span className={cn("min-w-0 flex-1 text-sm font-medium leading-snug sm:text-[.9375rem]", value ? "text-navy" : "text-gray-700")}>
              {feature.label}
            </span>
            {value ? (
              <Check aria-hidden="true" className="h-5 w-5 text-teal" strokeWidth={2.5} />
            ) : (
              <X aria-hidden="true" className="h-5 w-5 text-gray-600" strokeWidth={2.5} />
            )}
            <span className="sr-only">{value ? "Sim" : "Não"}</span>
          </li>
        );
      })}
    </ul>
  );
}
