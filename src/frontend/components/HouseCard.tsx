import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button";
import { LOGO, NEW_HOUSE_MS } from "@/lib/constants";
import { cn, houseImageUrl, houseUrl, truncateTip } from "@/lib/utils";
import type { House } from "@/types/house";

interface HouseCardProps {
  house: House;
}

function fallbackToLogo(event: React.SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  image.onerror = null;
  image.src = LOGO;
  image.style.backgroundColor = "whitesmoke";
}

export default function HouseCard({ house }: HouseCardProps) {
  const isNew = Date.now() - new Date(house.published_at).getTime() < NEW_HOUSE_MS;

  return (
    <div className="relative w-full px-[15px] md:max-w-[33.333333%] md:flex-[0_0_33.333333%]">
      <div className="relative mb-6 flex min-w-0 flex-col break-words rounded-bs border border-black/[.125] bg-white bg-clip-border shadow-bs hover:scale-105 hover:[transition:all_300ms_ease]">
        <Link to={houseUrl(house.id)}>
          <img
            src={houseImageUrl(house.id, 1)}
            alt="photo"
            onError={fallbackToLogo}
            className="h-[225px] w-full max-w-none"
          />
          {house.available ? (
            isNew && (
              <div className="absolute left-[13%] top-[10%] -translate-x-1/2 -translate-y-1/2">
                <h1 className="badge w-full bg-info text-center text-[1.25rem] text-white">
                  <strong>Novo</strong>
                </h1>
              </div>
            )
          ) : (
            <div className="absolute left-[52%] top-[58%] w-full -translate-x-1/2 -translate-y-1/2">
              <h1 className="badge w-[96%] bg-danger text-center text-[2rem] text-white">
                <strong>Já Foi!</strong>
              </h1>
            </div>
          )}
        </Link>
        <div className="min-h-px flex-auto p-5">
          <p>
            {house.title}
            <img className="float-right w-10 max-w-full" src={LOGO} alt="logo" />
          </p>
          <div className="flex items-center justify-between">
            <div className="relative inline-flex align-middle">
              <Link to={houseUrl(house.id)} className={cn(buttonVariants({ variant: "outline-navy", size: "sm" }))}>
                Ver mais
              </Link>
            </div>
            {house.available ? (
              <small className="text-gray-600">{truncateTip(house.tip)}</small>
            ) : (
              <small className="text-danger">Arrendado</small>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
