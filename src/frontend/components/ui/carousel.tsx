import * as React from "react";
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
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

const PREV_ICON = "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='%23fff' width='8' height='8' viewBox='0 0 8 8'%3e%3cpath d='M5.25 0l-4 4 4 4 1.5-1.5L4.25 4l2.5-2.5L5.25 0z'/%3e%3c/svg%3e\")";
const NEXT_ICON = "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='%23fff' width='8' height='8' viewBox='0 0 8 8'%3e%3cpath d='M2.75 0l-1.5 1.5L3.75 4l-2.5 2.5L2.75 8l4-4-4-4z'/%3e%3c/svg%3e\")";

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
  "absolute bottom-0 top-0 z-[1] flex w-[15%] items-center justify-center border-0 bg-transparent p-0 text-center text-white opacity-50 transition-opacity duration-150 ease-in-out hover:opacity-90 focus:opacity-90 focus:outline-none";

const CarouselPrevious = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => {
    const { scrollPrev } = useCarousel();
    return (
      <button ref={ref} type="button" className={cn(controlClass, "left-0", className)} onClick={scrollPrev} {...props}>
        <span aria-hidden="true" className="inline-block h-5 w-5 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: PREV_ICON }} />
        <span className="sr-only">Previous</span>
      </button>
    );
  }
);
CarouselPrevious.displayName = "CarouselPrevious";

const CarouselNext = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => {
    const { scrollNext } = useCarousel();
    return (
      <button ref={ref} type="button" className={cn(controlClass, "right-0", className)} onClick={scrollNext} {...props}>
        <span aria-hidden="true" className="inline-block h-5 w-5 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: NEXT_ICON }} />
        <span className="sr-only">Next</span>
      </button>
    );
  }
);
CarouselNext.displayName = "CarouselNext";

const CarouselIndicators = ({ className, ...props }: React.HTMLAttributes<HTMLOListElement>) => {
  const { scrollTo, selectedIndex, snapCount } = useCarousel();
  return (
    <ol
      className={cn("absolute bottom-0 left-0 right-0 z-[15] mx-[15%] mb-4 flex list-none justify-center pl-0", className)}
      {...props}
    >
      {Array.from({ length: snapCount }, (_, index) => (
        <li
          key={index}
          onClick={() => scrollTo(index)}
          className={cn(
            "mx-[3px] h-[3px] w-[30px] flex-[0_1_auto] cursor-pointer box-content border-y-[10px] border-transparent bg-white bg-clip-padding [transition:opacity_.6s_ease]",
            index === selectedIndex ? "opacity-100" : "opacity-50"
          )}
        />
      ))}
    </ol>
  );
};
CarouselIndicators.displayName = "CarouselIndicators";

export { type CarouselApi, Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, CarouselIndicators };
