import { useEffect, useRef, useState } from "react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { cn, houseImageUrl, imagePageUrl } from "@/lib/utils";
import type { House } from "@/types/house";

const INTERVAL = 5000;

interface HouseCarouselProps {
  house: House;
}

const FRAME = "mx-auto w-full md:max-w-[720px] md:px-5 md:pt-6 lg:max-w-[960px] xl:max-w-[1140px]";

const SLIDE = "aspect-[4/3] md:aspect-auto md:h-[min(68vh,600px)]";

function hideImage(event: React.SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.style.visibility = "hidden";
}

function neighbours(index: number, total: number): number[] {
  return [index, (index + 1) % total, (index + total - 1) % total];
}

export default function HouseCarousel({ house }: HouseCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [selected, setSelected] = useState(0);
  const total = Math.max(house.photos, 1);
  const [loaded, setLoaded] = useState(() => new Set(neighbours(0, total)));
  const strip = useRef<HTMLDivElement>(null);
  const slides = Array.from({ length: total }, (_, index) => index + 1);

  useEffect(() => {
    if (!api || hovered || focused) return;
    const timer = window.setInterval(() => api.scrollNext(), INTERVAL);
    return () => window.clearInterval(timer);
  }, [api, hovered, focused]);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => {
      const index = api.selectedScrollSnap();
      setSelected(index);
      setLoaded((current) => {
        const wanted = neighbours(index, total);
        return wanted.every((i) => current.has(i)) ? current : new Set([...current, ...wanted]);
      });
    };
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api, total]);

  useEffect(() => {
    const container = strip.current;
    const active = container?.children.item(selected);
    if (!container || !(active instanceof HTMLElement)) return;
    const left = active.offsetLeft - (container.clientWidth - active.offsetWidth) / 2;
    container.scrollTo({ left, behavior: "smooth" });
  }, [selected]);

  return (
    <div className={FRAME}>
      <div className="on-dark relative overflow-hidden bg-navy-deep md:rounded-lg md:shadow-lift">
        <Carousel
          setApi={setApi}
          opts={{ loop: true }}
          tabIndex={0}
          className="focus-visible:outline-offset-[-3px]"
          aria-label={`Fotos de ${house.title}`}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
          }}
        >
          <CarouselIndicators />
          <CarouselContent>
            {slides.map((number, index) => (
              <CarouselItem key={number} className={SLIDE} aria-label={`${number} de ${total}`}>
                <Link
                  to={imagePageUrl(house.id, number)}
                  tabIndex={index === selected ? 0 : -1}
                  className="block h-full w-full focus-visible:outline-offset-[-3px]"
                >
                  {loaded.has(index) && (
                    <img
                      className="h-full w-full max-w-none object-contain"
                      src={houseImageUrl(house, number)}
                      alt={`${house.title} - foto ${number}`}
                      decoding="async"
                      draggable={false}
                      onError={hideImage}
                    />
                  )}
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
          {total > 1 && (
            <>
              <CarouselPrevious />
              <CarouselNext />
            </>
          )}
        </Carousel>
        {!house.available && (
          <span className="pointer-events-none absolute -left-16 top-8 z-[2] w-60 -rotate-45 bg-danger py-2 text-center text-lg font-extrabold uppercase tracking-wide text-white shadow-lift md:-left-[4.5rem] md:top-10 md:w-72 md:text-xl">
            Já Foi!
          </span>
        )}
      </div>
      {total > 1 && (
        <div ref={strip} className="flex gap-2.5 overflow-x-auto px-4 py-3 [scrollbar-width:thin] sm:justify-center md:px-1 md:pb-1 md:pt-4">
          {slides.map((number, index) => (
            <button
              key={number}
              type="button"
              onClick={() => api?.scrollTo(index)}
              aria-label={`Ver foto ${number}`}
              aria-current={index === selected}
              className={cn(
                "h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-md p-0 ring-2 ring-offset-2 ring-offset-light transition-[opacity,box-shadow] duration-150",
                index === selected ? "opacity-100 ring-teal" : "opacity-60 ring-transparent hover:opacity-100"
              )}
            >
              <img
                src={houseImageUrl(house, number, "thumb")}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function HouseCarouselSkeleton() {
  return (
    <div className={FRAME}>
      <Skeleton className={cn(SLIDE, "w-full rounded-none md:rounded-lg")} />
    </div>
  );
}
