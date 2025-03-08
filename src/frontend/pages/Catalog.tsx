import { useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HouseCard from "@/components/HouseCard";
import Pagination from "@/components/Pagination";
import NotFound from "@/pages/NotFound";
import { useHouses } from "@/hooks/use-api";
import { ApiError } from "@/lib/api";
import type { CatalogType } from "@/types/house";

const CATALOGS = {
  all: {
    url: "/catalog",
    title: "Catálogo de Quartos e Apartamentos no Porto",
    description: "Consulte a nossa lista de quartos e apartamentos. Descubra um quarto ou apartamento a 50 passos de qualquer universidade.",
  },
  room: {
    url: "/catalog/rooms",
    title: "Catálogo de Quartos no Porto",
    description: "Consulte a nossa lista de quartos. Descubra um quarto a 50 passos de qualquer universidade.",
  },
  apartment: {
    url: "/catalog/apartments",
    title: "Catálogo de Apartamentos no Porto",
    description: "Consulte a nossa lista de apartamentos. Descubra um apartamento a 50 passos de qualquer universidade.",
  },
};

interface CatalogProps {
  type?: CatalogType;
}

export default function Catalog({ type }: CatalogProps) {
  const { page = "0" } = useParams();
  const { data, error } = useHouses(type, page);
  const catalog = CATALOGS[type ?? "all"];

  if (error instanceof ApiError && error.status === 404) {
    return <NotFound />;
  }

  return (
    <>
      <Seo title={catalog.title} description={catalog.description} />
      <Header />
      <main>
        <div className="container">
          <div className="bg-light py-12">
            <div className="row">
              {data?.houses.map((house) => <HouseCard key={house.id} house={house} />)}
            </div>
          </div>
        </div>
        {data && <Pagination url={catalog.url} current={data.page} pages={data.pages} />}
      </main>
      <Footer />
    </>
  );
}
