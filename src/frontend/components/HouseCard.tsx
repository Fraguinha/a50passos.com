import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { HouseFeatureIcons } from "@/components/HouseFeatures";
import { Skeleton } from "@/components/ui/skeleton";
import { LOGO, NEW_HOUSE_MS } from "@/lib/constants";
import { cn, houseImageUrl, houseUrl } from "@/lib/utils";
import type { House } from "@/types/house";

interface HouseCardProps {
  house: House;
}

function fallbackToLogo(event: React.SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  image.onerror = null;
  image.removeAttribute("srcset");
  image.src = LOGO;
  image.style.backgroundColor = "whitesmoke";
  image.style.objectFit = "contain";
}

export default function HouseCard({ house }: HouseCardProps) {
  const isNew = Date.now() - new Date(house.published_at).getTime() < NEW_HOUSE_MS;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg bg-white shadow-card ring-1 ring-black/5 transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-lift has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-navy">
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-200">
        <img
          src={houseImageUrl(house, 1, "card")}
          srcSet={`${houseImageUrl(house, 1, "thumb")} 320w, ${houseImageUrl(house, 1, "card")} 720w`}
          sizes="(min-width: 1200px) 350px, (min-width: 992px) 33vw, (min-width: 576px) 50vw, 100vw"
          alt={house.title}
          loading="lazy"
          decoding="async"
          onError={fallbackToLogo}
          className={cn(
            "absolute inset-0 h-full w-full max-w-none object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]",
            !house.available && "brightness-[.85] grayscale-[.7]"
          )}
        />
        {house.available ? (
          isNew && (
            <span className="badge absolute left-3 top-3 bg-teal px-3.5 py-1.5 text-[.8125rem] font-bold text-navy shadow-card">
              Novo
            </span>
          )
        ) : (
          <span className="absolute -right-12 top-6 w-44 rotate-45 bg-danger py-1.5 text-center text-[.9375rem] font-extrabold uppercase tracking-wide text-white shadow-card">
            Já Foi!
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="mb-1.5 line-clamp-2 text-[1.0625rem] font-bold leading-snug">
          <Link
            to={houseUrl(house.id)}
            className="text-navy outline-none after:absolute after:inset-0 after:content-[''] hover:text-navy hover:no-underline"
          >
            {house.title}
          </Link>
        </h2>
        {house.tip && (
          <p className="mb-4 flex items-center gap-1.5 text-sm text-gray-700">
            <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-navy/70" />
            <span className="truncate">{house.tip}</span>
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-gray-200 pt-4">
          <HouseFeatureIcons house={house} className="relative z-10" />
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex shrink-0 items-center gap-1 text-sm font-semibold",
              house.available ? "text-navy" : "text-danger"
            )}
          >
            {house.available ? "Ver mais" : "Arrendado"}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function HouseCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-white shadow-card ring-1 ring-black/5">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="p-5">
        <Skeleton className="mb-2 h-5 w-3/4" />
        <Skeleton className="mb-4 h-4 w-1/2" />
        <div className="flex items-center justify-between border-t border-gray-200 pt-4">
          <div className="flex gap-1">
            <Skeleton className="h-7 w-11 rounded-full" />
            <Skeleton className="h-7 w-7 rounded-full" />
            <Skeleton className="h-7 w-7 rounded-full" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
    </div>
  );
}
