import { useCallback, useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import ErrorState from "@/components/ErrorState";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import NotFound from "@/pages/NotFound";
import { useHouse } from "@/hooks/use-api";
import { ApiError } from "@/lib/api";
import { houseImageUrl, houseUrl, imagePageUrl } from "@/lib/utils";

const SWIPE_THRESHOLD = 50;

const navButtonClass =
  "absolute top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-95";

export default function Image() {
  const { id = "", number = "" } = useParams();
  const navigate = useNavigate();
  const { data: house, error, refetch, isRefetching } = useHouse(id);
  const touchStart = useRef<number | null>(null);
  const current = Number(number);
  const total = house?.photos ?? 0;

  const go = useCallback(
    (offset: number) => {
      if (total < 2) return;
      const next = ((current - 1 + offset + total) % total) + 1;
      navigate(imagePageUrl(id, next), { replace: true });
    },
    [current, id, navigate, total]
  );

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "ArrowRight") go(1);
      else if (event.key === "Escape") navigate(houseUrl(id));
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [go, id, navigate]);

  useEffect(() => {
    if (!house || total < 2) return;
    for (const neighbour of [(current % total) + 1, ((current + total - 2) % total) + 1]) {
      const image = new window.Image();
      image.src = houseImageUrl(house, neighbour);
    }
  }, [current, house, total]);

  if (error instanceof ApiError && error.status === 404) {
    return <NotFound />;
  }

  if (house && !(Number.isInteger(current) && current >= 1 && current <= total)) {
    return <NotFound />;
  }

  return (
    <main className="on-dark min-h-screen bg-navy-dark text-white">
      <Seo title={house ? `${house.title} - Foto ${current}` : `Foto ${number}`} description="" />
      <div className="relative z-20 flex h-14 items-center justify-between gap-4 px-3 shadow-[0_1px_0_rgb(255_255_255/0.08)] sm:px-4">
        <Link
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-white/90 transition-colors duration-150 hover:bg-white/10 hover:text-white hover:no-underline"
          to={houseUrl(id)}
        >
          <X aria-hidden="true" className="h-4 w-4" />
          Fechar
        </Link>
        {house && <span className="hidden min-w-0 truncate text-sm text-white/70 sm:block">{house.title}</span>}
        {house ? (
          <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-semibold tabular-nums text-white/90" aria-live="polite">
            {current} / {total}
          </span>
        ) : (
          <span />
        )}
      </div>
      {error ? (
        <ErrorState onRetry={() => refetch()} retrying={isRefetching} />
      ) : (
        <div
          className="relative flex min-h-[calc(100vh-56px)] touch-pan-y select-none items-center justify-center text-center"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            const end = event.changedTouches[0]?.clientX;
            touchStart.current = null;
            if (start === null || end === undefined || Math.abs(end - start) < SWIPE_THRESHOLD) return;
            go(end < start ? 1 : -1);
          }}
        >
          {house ? (
            <img
              key={current}
              src={houseImageUrl(house, current)}
              alt={`${house.title} - foto ${current}`}
              draggable={false}
              className="h-auto max-h-[calc(100vh-56px)] max-w-full animate-in fade-in-0 duration-300"
            />
          ) : (
            <Skeleton className="mx-auto h-[calc(100vh-56px)] w-full max-w-[1350px] rounded-none bg-white/5" />
          )}
          {total > 1 && (
            <>
              <button type="button" aria-label="Foto anterior" onClick={() => go(-1)} className={`${navButtonClass} left-4`}>
                <ChevronLeft aria-hidden="true" className="h-6 w-6" />
              </button>
              <button type="button" aria-label="Foto seguinte" onClick={() => go(1)} className={`${navButtonClass} right-4`}>
                <ChevronRight aria-hidden="true" className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      )}
    </main>
  );
}
