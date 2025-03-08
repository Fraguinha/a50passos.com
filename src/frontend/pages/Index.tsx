import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FadeUp from "@/components/FadeUp";
import AddPhotosDialog from "@/components/admin/AddPhotosDialog";
import CreateHouseDialog from "@/components/admin/CreateHouseDialog";
import EditManagedDialog from "@/components/admin/EditManagedDialog";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useMeta } from "@/hooks/use-api";
import { LOGO, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";

const features = [
  {
    title: "Internet",
    lead: "Todos os quartos vêm com internet incluída",
    text: "Internet ilimitada e está incluída no teu quarto! Não gastes os teus dados móveis nem te preocupes com contratos de fidelização!",
    container: "pt-12",
    column: "md:ml-[8.333333%]",
  },
  {
    title: "Limpeza",
    lead: "Serviços de limpeza das áreas comuns incluída",
    text: "Não te preocupes com nada, quando arrendas um quarto, a limpeza dos wc, cozinha e áreas comuns são por nossa conta!",
    container: "pt-6",
    column: "text-right md:ml-[58.333333%]",
  },
  {
    title: "Lavandaria",
    lead: "Serviço de lavandaria opcional",
    text: "Não queres andar carregado com malas de roupa para trás e para a frente? Temos disponíveis serviços de troca de lençóis de cama e banho e até lavamos a tua roupa!",
    container: "pt-6",
    column: "",
  },
  {
    title: "Duvidas?",
    lead: "Estamos aqui para ajudar",
    text: "Não ficaste esclarecido sobre os nossos serviços? Queres visitar os nossos quartos? Fala connosco, estamos disponíveis para te esclarecer e apoiar no que precisares!",
    container: "pt-6 pb-12",
    column: "text-right md:ml-[50%]",
  },
];

const heroButton = cn(buttonVariants({ variant: "info" }), "rounded-bs shadow-bs-lg");

export default function Index() {
  const { user } = useAuth();
  const { data: meta } = useMeta();

  return (
    <div className="bg-mint">
      <Seo
        title="Quartos e Apartamentos para Arrendar no Porto"
        description="És estudante? Estás à procura de arrendar no Porto? Seja qual for a Universidade temos um espaço a 50 passos!"
      />
      <Header />
      <main role="main">
        <div className="bg-[url('/images/misc/background.jpg')] bg-cover bg-center bg-no-repeat px-4 py-12 text-center sm:px-8">
          <div className="container !max-w-[50rem]">
            <h1 className="text-[1.5rem] font-[350] text-white [text-shadow:2px_4px_3px_rgba(0,0,0,0.3)]">
              Bem vindos ao Porto!
              <br />
              Bem vindos ao Polo Universitário!
            </h1>
            <div className="relative my-12 inline-flex align-middle">
              <Link to="/catalog/rooms/0" className={heroButton}>Quartos</Link>
            </div>{" "}
            <div className="relative my-12 inline-flex align-middle">
              <Link to="/catalog/apartments/0" className={heroButton}>Apartamentos</Link>
            </div>
            <p className="lead text-white [text-shadow:2px_4px_3px_rgba(0,0,0,0.3)]">
              <strong>
                Seja qual for a Universidade,
                <br />
                temos um espaço a 50 passos!
              </strong>
            </p>
          </div>
        </div>
        <div className="bg-white text-center shadow-bs">
          <br />
          <h5 className="text-dark">
            Fazemos a gestão de <strong className="text-teal">{meta?.managed}</strong> quartos.
            <br />
            Podemos cuidar dos seus?
          </h5>
          {user && (
            <div className="container">
              <div className="relative inline-flex align-middle">
                <AddPhotosDialog />
                <CreateHouseDialog />
              </div>{" "}
              <div className="relative inline-flex align-middle">
                <EditManagedDialog managed={meta?.managed} />
              </div>
            </div>
          )}
          <img className="h-auto w-[220px] max-w-full" alt="logo" src={LOGO} />
          <p className="text-center text-dark">
            A nossa{" "}
            <a className="link-style-light" href="/proposta.pdf">proposta</a>
          </p>
          <p className="text-center text-dark">
            Contacte-nos:
            <br />
            <a className="link-style-light" href={SITE.emailHref}>{SITE.email}</a>
            {" | "}
            <a className="link-style-light" href={SITE.phoneHref}>{SITE.phone}</a>
          </p>
          <br />
        </div>
        <FadeUp anchor="top-bottom" className="container my-12 bg-navy !p-1 shadow-bs">
          <div className="embed-responsive pt-[56.25%]">
            <iframe
              title="a50passos video"
              src={SITE.video}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </FadeUp>
        {features.map((feature) => (
          <FadeUp key={feature.title} anchor="center-bottom" className={cn("container my-12", feature.container)}>
            <div className="row">
              <div className={cn("relative w-full rounded-bs bg-white px-[15px] shadow-bs md:max-w-[41.666667%] md:flex-[0_0_41.666667%]", feature.column)}>
                <h2 className="py-6 text-navy">{feature.title}</h2>
                <p className="lead text-gray-600">
                  <em>{feature.lead}</em>
                </p>
                <p>{feature.text}</p>
              </div>
            </div>
          </FadeUp>
        ))}
        <Partnership
          className="bg-brown text-navy"
          logo="/images/misc/livinvicta.png"
          alt="livinvicta logo"
          href={SITE.livinvicta}
          buttonClass={cn(buttonVariants({ variant: "outline-navy", size: "sm" }), "focus:bg-navy focus:text-white")}
        />
        <Partnership
          className="bg-navy text-white"
          logo="/images/misc/galaxia.jpg"
          alt="galaxia logo"
          href={SITE.galaxia}
          buttonClass={cn(buttonVariants({ variant: "outline-info", size: "sm" }))}
        />
      </main>
      <Footer />
    </div>
  );
}

interface PartnershipProps {
  className: string;
  logo: string;
  alt: string;
  href: string;
  buttonClass: string;
}

function Partnership({ className, logo, alt, href, buttonClass }: PartnershipProps) {
  return (
    <div className={cn("mb-12 text-center shadow-bs", className)}>
      <div className="container">
        <br />
        <h2 className="py-2">
          <strong>Parceria</strong>
        </h2>
        <div className="row justify-center py-2">
          <div className="relative w-full px-[15px] text-center md:max-w-[50%] md:flex-[0_0_50%]">
            <img className="mb-4 h-auto max-w-full" alt={alt} src={logo} />
            <div className="relative inline-flex align-middle">
              <a href={href} target="_blank" rel="noreferrer noopener" className={buttonClass}>
                Saber mais
              </a>
            </div>
          </div>
        </div>
        <br />
      </div>
    </div>
  );
}
