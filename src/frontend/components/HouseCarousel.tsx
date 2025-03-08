import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Carousel,
  CarouselContent,
  CarouselIndicators,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { houseImageUrl, imagePageUrl } from "@/lib/utils";
import type { House } from "@/types/house";

const INTERVAL = 5000;

interface HouseCarouselProps {
  house: House;
}

function hideImage(event: React.SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.style.cssText = "visibility: hidden; min-height: 75vh; background-color: whitesmoke";
}

export default function HouseCarousel({ house }: HouseCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [paused, setPaused] = useState(false);
  const slides = Array.from({ length: Math.max(house.photos, 1) }, (_, index) => index + 1);

  useEffect(() => {
    if (!api || paused) return;
    const timer = window.setInterval(() => api.scrollNext(), INTERVAL);
    return () => window.clearInterval(timer);
  }, [api, paused]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      className="bg-[rgba(192,192,192,.25)] shadow-bs"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <CarouselIndicators />
      <CarouselContent>
        {slides.map((number) => (
          <CarouselItem key={number} className="text-center">
            <Link to={imagePageUrl(house.id, number)}>
              <img className="h-auto max-w-full" src={houseImageUrl(house.id, number)} alt="" onError={hideImage} />
            </Link>
            {!house.available && (
              <div className="absolute left-[15%] right-[15%] top-1/2 z-10 -translate-y-1/2 py-5 text-center text-white">
                <div className="absolute left-1/2 top-1/2 w-3/4 -translate-x-1/2 -translate-y-1/2 -rotate-[10deg]">
                  <h1 className="badge w-full bg-danger text-center text-[3rem] text-white">Já Foi!</h1>
                </div>
              </div>
            )}
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}
