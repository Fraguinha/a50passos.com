import { useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HouseCarousel from "@/components/HouseCarousel";
import HouseTable from "@/components/HouseTable";
import ContactToast from "@/components/ContactToast";
import ToggleHouseDialog from "@/components/admin/ToggleHouseDialog";
import EditHouseTextDialog from "@/components/admin/EditHouseTextDialog";
import EditHouseCheckboxDialog from "@/components/admin/EditHouseCheckboxDialog";
import EditHouseWCDialog from "@/components/admin/EditHouseWCDialog";
import RemoveHouseDialog from "@/components/admin/RemoveHouseDialog";
import NotFound from "@/pages/NotFound";
import { useAuth } from "@/hooks/use-auth";
import { useHouse } from "@/hooks/use-api";
import { mapUrl } from "@/lib/utils";

export default function HouseDetail() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const { data: house, error } = useHouse(id);

  if (error) {
    return <NotFound />;
  }

  if (!house) {
    return (
      <>
        <Header />
        <main role="main" className="min-h-screen" />
      </>
    );
  }

  const authenticated = Boolean(user);

  return (
    <>
      <Seo title={house.title} description={house.description} />
      <Header />
      <main role="main">
        <div className="bg-light">
          <HouseCarousel house={house} />
          <div className="container">
            <div className="row">
              <div className="relative w-full px-[15px]">
                <hr />
                {authenticated && <ToggleHouseDialog house={house} />}
                <h2>
                  {house.available ? (
                    <span className="badge float-right bg-success text-white">Disponível</span>
                  ) : (
                    <span className="badge float-right bg-danger text-white">Arrendado</span>
                  )}
                </h2>
                <h1>
                  {house.title}{" "}
                  {authenticated && <EditHouseTextDialog house={house} field="title" name="Título" limit />}
                </h1>
                <h2 className="text-gray-600">
                  {house.address}{" "}
                  {authenticated && <EditHouseTextDialog house={house} field="address" name="Endereço" />}
                </h2>
                <hr />
              </div>
            </div>
            <div className="row">
              <p className="lead relative my-4 w-full px-[15px] text-center text-gray-600">
                <em>{house.tip}</em>{" "}
                {authenticated && <EditHouseTextDialog house={house} field="tip" name="Tooltip" limit />}
              </p>
            </div>
            <div className="row">
              <div className="relative my-6 w-full px-[15px] md:max-w-[41.666667%] md:flex-[0_0_41.666667%]">
                <h3 className="pb-6 text-center">
                  Descrição{" "}
                  {authenticated && <EditHouseTextDialog house={house} field="description" name="Descrição" long />}
                </h3>
                <p>{house.description}</p>
                <h4 className="pt-6 text-center">Informação adicional</h4>
                <HouseTable house={house} />
                {authenticated && (
                  <>
                    <EditHouseCheckboxDialog house={house} />
                    <EditHouseWCDialog house={house} />
                  </>
                )}
              </div>
              <div className="relative my-6 w-full px-[15px] md:max-w-[58.333333%] md:flex-[0_0_58.333333%]">
                <h3 className="pb-6 text-center">Localização</h3>
                <div className="embed-responsive pt-[75%]">
                  <iframe title="Localização" src={mapUrl(house.address)} allowFullScreen />
                </div>
              </div>
            </div>
            <div className="row">
              <div className="relative my-6 w-full max-w-full flex-1 basis-0 px-[15px]">
                <h4 className="pt-6 text-center">Referencia</h4>
                {authenticated && <RemoveHouseDialog house={house} />}
                <p className="text-center">{house.id}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      {house.available && <ContactToast />}
    </>
  );
}
