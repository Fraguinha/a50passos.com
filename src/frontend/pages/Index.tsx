import { Link } from "react-router-dom";
import { ArrowRight, FileText, Mail, MessageCircle, Phone, Sparkles, WashingMachine, Wifi, type LucideIcon } from "lucide-react";
import Seo from "@/components/Seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import AdminPanel from "@/components/admin/AdminPanel";
import CreateHouseDialog from "@/components/admin/CreateHouseDialog";
import EditManagedDialog from "@/components/admin/EditManagedDialog";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useMeta } from "@/hooks/use-api";
import { LOGO, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";

const features: { title: string; lead: string; text: string; icon: LucideIcon }[] = [
  {
    title: "Internet",
    lead: "Todos os quartos vêm com internet incluída",
    text: "Internet ilimitada e está incluída no teu quarto! Não gastes os teus dados móveis nem te preocupes com contratos de fidelização!",
    icon: Wifi,
  },
  {
    title: "Limpeza",
    lead: "Serviços de limpeza das áreas comuns incluída",
    text: "Não te preocupes com nada, quando arrendas um quarto, a limpeza dos wc, cozinha e áreas comuns são por nossa conta!",
    icon: Sparkles,
  },
  {
    title: "Lavandaria",
    lead: "Serviço de lavandaria opcional",
    text: "Não queres andar carregado com malas de roupa para trás e para a frente? Temos disponíveis serviços de troca de lençóis de cama e banho e até lavamos a tua roupa!",
    icon: WashingMachine,
  },
  {
    title: "Duvidas?",
    lead: "Estamos aqui para ajudar",
    text: "Não ficaste esclarecido sobre os nossos serviços? Queres visitar os nossos quartos? Fala connosco, estamos disponíveis para te esclarecer e apoiar no que precisares!",
    icon: MessageCircle,
  },
];

const contactLinkClass = "inline-flex items-center gap-2 font-medium text-teal";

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
        <section className="on-dark relative isolate flex min-h-[60vh] items-center overflow-hidden md:min-h-[70vh]">
          <img src="/images/misc/background.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full max-w-none object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/85 via-navy/60 to-navy/90" />
          <div className="container pb-28 pt-14 text-center md:pb-36 md:pt-16">
            <h1 className="mx-auto mb-0 max-w-4xl text-[2rem] font-extrabold leading-[1.1] text-white [text-shadow:0_2px_12px_rgb(16_30_46/0.35)] sm:text-[2.75rem] md:text-[3.5rem]">
              Bem vindos ao Porto!
              <br />
              Bem vindos ao Polo Universitário!
            </h1>
            <p className="mx-auto mb-0 mt-5 max-w-xl text-[1.125rem] font-medium leading-relaxed text-white/90 md:text-[1.375rem]">
              Seja qual for a Universidade,
              <br />
              temos um espaço a 50 passos!
            </p>
            <div className="mx-auto mt-9 flex max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
              <Link to="/catalog/rooms/0" className={cn(buttonVariants({ variant: "teal", size: "lg" }), "min-w-[10rem]")}>
                Quartos
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link to="/catalog/apartments/0" className={cn(buttonVariants({ variant: "light", size: "lg" }), "min-w-[10rem]")}>
                Apartamentos
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
        <section aria-labelledby="managed-heading" className="container relative z-10 -mt-16 md:-mt-20">
          <div className="rounded-lg bg-white p-6 shadow-lift ring-1 ring-black/5 sm:p-8 md:p-10">
            <div className="grid items-center gap-8 text-center lg:grid-cols-[auto_1fr] lg:gap-10 lg:text-left">
              <div className="flex items-center justify-center gap-5 lg:border-r lg:border-gray-200 lg:pr-10">
                <img className="h-20 w-20 rounded-lg object-contain ring-1 ring-black/5 md:h-24 md:w-24" alt="a50passos" src={LOGO} width={96} height={96} />
                <div className="text-left">
                  {meta ? (
                    <span className="block text-[3rem] font-extrabold leading-none tracking-tight text-teal md:text-[3.5rem]">
                      {meta.managed}
                    </span>
                  ) : (
                    <Skeleton className="h-12 w-24" />
                  )}
                  <span className="mt-1.5 block text-sm font-bold uppercase tracking-[0.12em] text-gray-700">quartos geridos</span>
                </div>
              </div>
              <div>
                <h2 id="managed-heading" className="mb-5 text-[1.5rem] md:text-[1.875rem]">Podemos cuidar dos seus?</h2>
                <div className="flex flex-col items-center gap-5 md:flex-row md:flex-wrap md:justify-center md:gap-6 lg:justify-start">
                  <a href="/proposta.pdf" className={buttonVariants()}>
                    <FileText aria-hidden="true" className="h-4 w-4" />
                    A nossa proposta
                  </a>
                  <div className="flex flex-col items-center gap-2 text-[.9375rem] sm:flex-row sm:flex-wrap sm:gap-x-5">
                    <span className="text-gray-700">Contacte-nos:</span>
                    <a className={contactLinkClass} href={SITE.emailHref}>
                      <Mail aria-hidden="true" className="h-4 w-4" />
                      {SITE.email}
                    </a>
                    <a className={contactLinkClass} href={SITE.phoneHref}>
                      <Phone aria-hidden="true" className="h-4 w-4" />
                      {SITE.phone}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {user && (
            <AdminPanel className="mt-6">
              <CreateHouseDialog />
              <EditManagedDialog managed={meta?.managed} />
            </AdminPanel>
          )}
        </section>
        <section aria-labelledby="services-heading" className="section">
          <div className="container">
            <SectionHeading id="services-heading" title="Os nossos serviços" center className="mb-10 md:mb-14" />
            <div className="mx-auto max-w-2xl space-y-5 lg:max-w-none lg:space-y-0">
              {features.map((feature, index) => (
                <article
                  key={feature.title}
                  className={cn(
                    "flex gap-5 rounded-lg bg-white p-6 shadow-card ring-1 ring-black/5 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lift md:p-8 lg:w-[47%]",
                    index % 2 === 1 && "lg:ml-auto",
                    index > 0 && "lg:-mt-12",
                  )}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal/20 text-teal ring-4 ring-teal/10">
                    <feature.icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="mb-1">{feature.title}</h3>
                    <p className="mb-3 text-[.9375rem] font-semibold text-teal">{feature.lead}</p>
                    <p className="mb-0 leading-relaxed text-gray-700">{feature.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <Partnership
          className="on-dark bg-navy text-white"
          logo="/images/misc/galaxia.jpg"
          alt="Galáxia Investimentos"
          href={SITE.galaxia}
          logoClass="ring-1 ring-white/10"
          buttonClass={buttonVariants({ variant: "galaxia" })}
          accentClass="bg-galaxia"
          light
        />
        <Partnership
          className="bg-brown text-navy"
          logo="/images/misc/livinvicta.png"
          alt="livinvicta"
          href={SITE.livinvicta}
          logoClass="bg-white/30 p-6 ring-1 ring-white/40 md:p-8"
          buttonClass={buttonVariants()}
          accentClass="bg-navy"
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
  logoClass: string;
  buttonClass: string;
  accentClass?: string;
  light?: boolean;
}

function Partnership({ className, logo, alt, href, logoClass, buttonClass, accentClass, light = false }: PartnershipProps) {
  return (
    <section className={cn("section text-center", className)}>
      <div className="container">
        <SectionHeading title="Parceria" center light={light} accentClass={accentClass} />
        <div className={cn("mx-auto mb-8 max-w-md overflow-hidden rounded-lg shadow-card", logoClass)}>
          <img className="block h-auto w-full" alt={alt} src={logo} loading="lazy" />
        </div>
        <a href={href} target="_blank" rel="noreferrer noopener" className={buttonClass}>
          Saber mais
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
