import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Seo from "@/components/Seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HouseCard, { HouseCardSkeleton } from "@/components/HouseCard";
import Pagination from "@/components/Pagination";
import ErrorState from "@/components/ErrorState";
import { Switch } from "@/components/ui/switch";
import NotFound from "@/pages/NotFound";
import { useHouses } from "@/hooks/use-api";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { CatalogType } from "@/types/house";

const SKELETONS = 6;

function plural(count: number, singular: string, many: string): string {
  return `${count} ${count === 1 ? singular : many}`;
}

const CATALOGS = {
  all: {
    url: "/catalog",
    label: "Todos",
    heading: "Catálogo",
    title: "Catálogo de Quartos e Apartamentos no Porto",
    description: "Consulte a nossa lista de quartos e apartamentos. Descubra um quarto ou apartamento a 50 passos de qualquer universidade.",
  },
  room: {
    url: "/catalog/rooms",
    label: "Quartos",
    heading: "Quartos",
    title: "Catálogo de Quartos no Porto",
    description: "Consulte a nossa lista de quartos. Descubra um quarto a 50 passos de qualquer universidade.",
  },
  apartment: {
    url: "/catalog/apartments",
    label: "Apartamentos",
    heading: "Apartamentos",
    title: "Catálogo de Apartamentos no Porto",
    description: "Consulte a nossa lista de apartamentos. Descubra um apartamento a 50 passos de qualquer universidade.",
  },
};

const SEGMENTS = ["room", "apartment", "all"] as const;

interface CatalogProps {
  type?: CatalogType;
}

export default function Catalog({ type }: CatalogProps) {
  const { page = "0" } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const rented = searchParams.get("arrendados") !== "0";
  const search = rented ? "" : "?arrendados=0";
  const { data, error, isPending, refetch, isRefetching } = useHouses(type, page, rented);
  const current = type ?? "all";
  const catalog = CATALOGS[current];

  if (error instanceof ApiError && error.status === 404) {
    return <NotFound />;
  }

  const counts = data && [
    plural(data.available, "disponível", "disponíveis"),
    ...(rented ? [plural(data.total - data.available, "arrendado", "arrendados")] : []),
  ].join(" · ");

  return (
    <>
      <Seo title={catalog.title} description={catalog.description} />
      <Header />
      <main className="bg-light">
        <section className="on-dark relative overflow-hidden bg-navy pb-20 pt-10 md:pb-24 md:pt-14">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(60rem_20rem_at_85%_0%,rgb(33_201_201/0.18),transparent_70%)]"
          />
          <div className="container relative">
            <p className="eyebrow text-teal">Arrendamento no Porto</p>
            <h1 className="mb-3 text-white">{catalog.heading}</h1>
            <p className="mb-0 max-w-2xl text-[1.0625rem] text-white/75">{catalog.description}</p>
          </div>
        </section>
        <div className="container relative -mt-10 pb-12 md:-mt-12">
          <div className="flex flex-col gap-3 rounded-lg bg-white p-3 shadow-card ring-1 ring-black/5 lg:flex-row lg:items-center lg:justify-between lg:p-3.5">
            <nav aria-label="Tipo de imóvel">
              <ul className="mb-0 flex list-none rounded-full bg-light p-1 pl-1 ring-1 ring-black/5">
                {SEGMENTS.map((segment) => {
                  const active = segment === current;
                  return (
                    <li key={segment} className="flex-1 lg:flex-none">
                      <Link
                        to={`${CATALOGS[segment].url}/0${search}`}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "block whitespace-nowrap rounded-full px-3 py-2 text-center text-sm font-semibold transition-colors duration-150 hover:no-underline sm:px-5",
                          active ? "bg-navy text-white shadow-soft hover:text-white" : "text-gray-700 hover:bg-white hover:text-navy"
                        )}
                      >
                        {CATALOGS[segment].label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="flex items-center justify-between gap-5 px-1 lg:justify-end lg:px-2">
              <p className="mb-0 text-sm font-medium text-gray-700" aria-live="polite">{counts}</p>
              <label className="mb-0 flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap text-sm font-medium text-navy">
                <Switch
                  checked={rented}
                  onCheckedChange={(checked) => navigate(`${catalog.url}/0${checked ? "" : "?arrendados=0"}`)}
                />
                Mostrar arrendados
              </label>
            </div>
          </div>
          {error ? (
            <ErrorState onRetry={() => refetch()} retrying={isRefetching} />
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {isPending
                ? Array.from({ length: SKELETONS }, (_, index) => <HouseCardSkeleton key={index} />)
                : data.houses.map((house) => <HouseCard key={house.id} house={house} />)}
            </div>
          )}
        </div>
        {data && <Pagination url={catalog.url} search={search} current={data.page} pages={data.pages} />}
      </main>
      <Footer />
    </>
  );
}
