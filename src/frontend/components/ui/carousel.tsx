import * as React from "react";
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type CarouselApi = UseEmblaCarouselType[1];
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>;
type CarouselOptions = UseCarouselParameters[0];
type CarouselPlugin = UseCarouselParameters[1];

type CarouselProps = {
  opts?: CarouselOptions;
  plugins?: CarouselPlugin;
  setApi?: (api: CarouselApi) => void;
};

type CarouselContextProps = {
  carouselRef: UseEmblaCarouselType[0];
  api: CarouselApi;
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
  selectedIndex: number;
  snapCount: number;
} & CarouselProps;

const CarouselContext = React.createContext<CarouselContextProps | null>(null);

function useCarousel() {
  const context = React.useContext(CarouselContext);
  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }
  return context;
}

const Carousel = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & CarouselProps>(
  ({ opts, setApi, plugins, className, children, ...props }, ref) => {
    const [carouselRef, api] = useEmblaCarousel({ ...opts, axis: "x" }, plugins);
    const [selectedIndex, setSelectedIndex] = React.useState(0);
    const [snapCount, setSnapCount] = React.useState(0);

    const onSelect = React.useCallback((api: CarouselApi) => {
      if (!api) return;
      setSelectedIndex(api.selectedScrollSnap());
      setSnapCount(api.scrollSnapList().length);
    }, []);

    const scrollPrev = React.useCallback(() => { api?.scrollPrev(); }, [api]);
    const scrollNext = React.useCallback(() => { api?.scrollNext(); }, [api]);
    const scrollTo = React.useCallback((index: number) => { api?.scrollTo(index); }, [api]);

    const handleKeyDown = React.useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          scrollPrev();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          scrollNext();
        }
      },
      [scrollPrev, scrollNext]
    );

    React.useEffect(() => {
      if (!api || !setApi) return;
      setApi(api);
    }, [api, setApi]);

    React.useEffect(() => {
      if (!api) return;
      onSelect(api);
      api.on("reInit", onSelect);
      api.on("select", onSelect);
      return () => {
        api.off("reInit", onSelect);
        api.off("select", onSelect);
      };
    }, [api, onSelect]);

    return (
      <CarouselContext.Provider
        value={{ carouselRef, api, opts, scrollPrev, scrollNext, scrollTo, selectedIndex, snapCount }}
      >
        <div
          ref={ref}
          onKeyDownCapture={handleKeyDown}
          className={cn("relative", className)}
          role="region"
          aria-roledescription="carousel"
          {...props}
        >
          {children}
        </div>
      </CarouselContext.Provider>
    );
  }
);
Carousel.displayName = "Carousel";

const CarouselContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { carouselRef, api } = useCarousel();
    const [height, setHeight] = React.useState<number>();

    React.useEffect(() => {
      if (!api) return;
      const update = () => setHeight(api.slideNodes()[api.selectedScrollSnap()]?.offsetHeight);
      const observer = new ResizeObserver(update);
      api.slideNodes().forEach((node) => observer.observe(node));
      update();
      api.on("select", update);
      api.on("reInit", update);
      return () => {
        observer.disconnect();
        api.off("select", update);
        api.off("reInit", update);
      };
    }, [api]);

    return (
      <div ref={carouselRef} className="relative w-full overflow-hidden" style={{ height }}>
        <div ref={ref} className={cn("flex items-start", className)} {...props} />
      </div>
    );
  }
);
CarouselContent.displayName = "CarouselContent";

const CarouselItem = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="group"
      aria-roledescription="slide"
      className={cn("relative min-w-0 shrink-0 grow-0 basis-full", className)}
      {...props}
    />
  )
);
CarouselItem.displayName = "CarouselItem";

const controlClass =
  "absolute top-1/2 z-[1] flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-navy-deep/55 p-0 text-white shadow-card backdrop-blur-sm transition-[background-color,transform] duration-150 ease-out hover:bg-navy-deep/80 active:scale-95";

const CarouselPrevious = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => {
    const { scrollPrev } = useCarousel();
    return (
      <button ref={ref} type="button" className={cn(controlClass, "left-3 md:left-4", className)} onClick={scrollPrev} {...props}>
        <ChevronLeft aria-hidden="true" className="h-6 w-6" />
        <span className="sr-only">Anterior</span>
      </button>
    );
  }
);
CarouselPrevious.displayName = "CarouselPrevious";

const CarouselNext = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => {
    const { scrollNext } = useCarousel();
    return (
      <button ref={ref} type="button" className={cn(controlClass, "right-3 md:right-4", className)} onClick={scrollNext} {...props}>
        <ChevronRight aria-hidden="true" className="h-6 w-6" />
        <span className="sr-only">Seguinte</span>
      </button>
    );
  }
);
CarouselNext.displayName = "CarouselNext";

const CarouselIndicators = ({ className, ...props }: React.HTMLAttributes<HTMLOListElement>) => {
  const { scrollTo, selectedIndex, snapCount } = useCarousel();
  return (
    <ol
      className={cn("absolute bottom-0 left-0 right-0 z-[15] mx-[20%] mb-3 flex list-none justify-center pl-0", className)}
      {...props}
    >
      {Array.from({ length: snapCount }, (_, index) => (
        <li
          key={index}
          onClick={() => scrollTo(index)}
          className={cn(
            "mx-0.5 box-content h-1.5 w-1.5 cursor-pointer rounded-full border-[6px] border-transparent bg-white bg-clip-padding transition-[width,opacity] duration-300",
            index === selectedIndex ? "w-5 opacity-100" : "opacity-60"
          )}
        />
      ))}
    </ol>
  );
};
CarouselIndicators.displayName = "CarouselIndicators";

export { type CarouselApi, Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, CarouselIndicators };
