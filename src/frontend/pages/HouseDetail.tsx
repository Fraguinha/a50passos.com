import { useParams } from "react-router-dom";
import { Hash, Info, Mail, MapPin, Phone } from "lucide-react";
import Seo from "@/components/Seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ErrorState from "@/components/ErrorState";
import HouseCarousel, { HouseCarouselSkeleton } from "@/components/HouseCarousel";
import HouseFeatureGrid from "@/components/HouseFeatures";
import SectionHeading from "@/components/SectionHeading";
import { WhatsAppIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import AdminPanel from "@/components/admin/AdminPanel";
import ToggleHouseDialog from "@/components/admin/ToggleHouseDialog";
import ManagePhotosDialog from "@/components/admin/ManagePhotosDialog";
import EditHouseTextDialog from "@/components/admin/EditHouseTextDialog";
import EditHouseCheckboxDialog from "@/components/admin/EditHouseCheckboxDialog";
import EditHouseWCDialog from "@/components/admin/EditHouseWCDialog";
import RemoveHouseDialog from "@/components/admin/RemoveHouseDialog";
import NotFound from "@/pages/NotFound";
import { useAuth } from "@/hooks/use-auth";
import { useHouse } from "@/hooks/use-api";
import { ApiError } from "@/lib/api";
import { SITE } from "@/lib/constants";
import { cn, houseWhatsappMessage, mapUrl, whatsappUrl } from "@/lib/utils";

export default function HouseDetail() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const { data: house, error, refetch, isRefetching } = useHouse(id);

  if (error instanceof ApiError && error.status === 404) {
    return <NotFound />;
  }

  if (error) {
    return (
      <>
        <Header />
        <main role="main" className="min-h-screen bg-light">
          <div className="container">
            <ErrorState onRetry={() => refetch()} retrying={isRefetching} />
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!house) {
    return (
      <>
        <Header />
        <main role="main" className="min-h-screen bg-light" aria-busy="true">
          <HouseDetailSkeleton />
        </main>
      </>
    );
  }

  const authenticated = Boolean(user);

  return (
    <>
      <Seo title={house.title} description={house.description} />
      <Header />
      <main role="main" className="bg-light">
        <HouseCarousel house={house} />
        <div className="container pb-16 pt-8 md:pt-10">
          {authenticated && (
            <AdminPanel className="mb-8">
              <ToggleHouseDialog house={house} />
              <ManagePhotosDialog house={house} />
              <EditHouseCheckboxDialog house={house} />
              <EditHouseWCDialog house={house} />
              <div className="sm:ml-auto">
                <RemoveHouseDialog house={house} />
              </div>
            </AdminPanel>
          )}
          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <h1 className="mb-0 text-[1.875rem] md:text-[2.5rem]">
                {house.title}{" "}
                {authenticated && <EditHouseTextDialog house={house} field="title" name="Título" limit />}
              </h1>
              {house.available ? (
                <span className="badge bg-teal px-3.5 py-1.5 text-sm text-navy">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-navy" />
                  Disponível
                </span>
              ) : (
                <span className="badge bg-danger px-3.5 py-1.5 text-sm text-white">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-white/80" />
                  Arrendado
                </span>
              )}
            </div>
            <p className="mb-0 mt-3 flex items-center gap-2 text-[1.0625rem] text-gray-700 md:text-[1.125rem]">
              <MapPin aria-hidden="true" className="h-5 w-5 shrink-0 text-navy/70" />
              <span>
                {house.address}{" "}
                {authenticated && <EditHouseTextDialog house={house} field="address" name="Endereço" />}
              </span>
            </p>
            {(house.tip || authenticated) && (
              <p className="mb-0 mt-5 flex items-start gap-3 rounded-lg border-l-4 border-teal bg-white px-4 py-3.5 text-[1.0625rem] text-navy shadow-soft">
                <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-navy" />
                <span>
                  <em>{house.tip}</em>{" "}
                  {authenticated && <EditHouseTextDialog house={house} field="tip" name="Tooltip" limit />}
                </span>
              </p>
            )}
          </div>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
            <div>
              <section aria-labelledby="description-heading" className="mb-12">
                <SectionHeading
                  id="description-heading"
                  title={
                    <>
                      Descrição{" "}
                      {authenticated && <EditHouseTextDialog house={house} field="description" name="Descrição" long />}
                    </>
                  }
                  className="mb-5"
                />
                <p className="mb-0 text-[1.0625rem] leading-relaxed text-body">{house.description}</p>
              </section>
              <section aria-labelledby="features-heading">
                <SectionHeading id="features-heading" title="Informação adicional" className="mb-5" />
                <HouseFeatureGrid house={house} />
              </section>
            </div>
            <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
              <section aria-labelledby="contact-heading" className="rounded-lg bg-white p-6 shadow-card ring-1 ring-black/5">
                <h2 id="contact-heading" className="mb-1 text-[1.375rem]">Interessado?</h2>
                <p className="mb-5 text-[.9375rem] text-gray-700">Fale connosco sobre este imóvel.</p>
                <div className="flex flex-col gap-3">
                  <a
                    href={whatsappUrl(houseWhatsappMessage(house))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants({ variant: "whatsapp" }), "w-full")}
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    WhatsApp
                  </a>
                  <a href={SITE.phoneHref} className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
                    <Phone aria-hidden="true" className="h-4 w-4" />
                    {SITE.phone}
                  </a>
                  <a href={SITE.emailHref} className="mt-1 inline-flex items-center justify-center gap-2 text-[.9375rem] font-medium">
                    <Mail aria-hidden="true" className="h-4 w-4" />
                    {SITE.email}
                  </a>
                </div>
              </section>
              <section aria-labelledby="location-heading">
                <h2 id="location-heading" className="mb-3 text-[1.125rem]">Localização</h2>
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-gray-200 shadow-card ring-1 ring-black/5 sm:aspect-[16/9] lg:aspect-[4/3]">
                  <iframe title="Localização" src={mapUrl(house.address)} loading="lazy" allowFullScreen className="absolute inset-0 h-full w-full border-0" />
                </div>
              </section>
            </aside>
          </div>
          <p className="mb-0 mt-14 flex items-center justify-center gap-1.5 border-t border-black/10 pt-6 text-sm text-gray-700">
            <Hash aria-hidden="true" className="h-3.5 w-3.5" />
            Referência: <span className="font-semibold">{house.id}</span>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

function HouseDetailSkeleton() {
  return (
    <>
      <HouseCarouselSkeleton />
      <div className="container pb-16 pt-8 md:pt-10">
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-2/3 md:w-1/2" />
            <Skeleton className="h-7 w-24 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-6 w-1/2 md:w-1/3" />
          <Skeleton className="mt-5 h-12 w-full" />
        </div>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          <div>
            <Skeleton className="mb-5 h-8 w-40" />
            <Skeleton className="mb-2 h-4 w-full" />
            <Skeleton className="mb-2 h-4 w-full" />
            <Skeleton className="mb-12 h-4 w-5/6" />
            <Skeleton className="mb-5 h-8 w-56" />
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-[4.5rem] rounded-lg" />
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 rounded-lg" />
            <Skeleton className="aspect-[4/3] rounded-lg sm:aspect-[16/9] lg:aspect-[4/3]" />
          </div>
        </div>
      </div>
    </>
  );
}
