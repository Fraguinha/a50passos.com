import { Link } from "react-router-dom";
import { ArrowUp, Mail, Phone } from "lucide-react";
import BrandLink from "@/components/BrandLink";
import { LinkedinIcon } from "@/components/icons";
import { SITE } from "@/lib/constants";

const linkClass = "inline-flex items-center gap-2.5 text-white/80 transition-colors duration-150 hover:text-white hover:no-underline";

const iconClass = "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal text-white";

const catalogLinks = [
  { href: "/catalog/rooms/0", label: "Quartos" },
  { href: "/catalog/apartments/0", label: "Apartamentos" },
  { href: "/catalog/0", label: "Todos" },
];

export default function Footer() {
  return (
    <footer className="on-dark border-t border-white/10 bg-navy text-white/80">
      <div className="container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <BrandLink />
          <p className="mb-0 mt-4 max-w-xs text-[.9375rem] leading-relaxed text-white/70">
            Seja qual for a Universidade, temos um espaço a 50 passos!
          </p>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.14em] text-white">Contactos</h2>
          <ul className="mb-0 list-none space-y-3 pl-0 text-[.9375rem]">
            <li>
              <a href={SITE.linkedin} className={linkClass} target="_blank" rel="noreferrer noopener">
                <span className={iconClass}><LinkedinIcon className="h-3.5 w-3.5" /></span> a50passos
              </a>
            </li>
            <li>
              <a href={SITE.emailHref} className={linkClass}>
                <span className={iconClass}><Mail aria-hidden="true" className="h-3.5 w-3.5" /></span> {SITE.email}
              </a>
            </li>
            <li>
              <a href={SITE.phoneHref} className={linkClass}>
                <span className={iconClass}><Phone aria-hidden="true" className="h-3.5 w-3.5" /></span> {SITE.phone}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.14em] text-white">Catálogo</h2>
          <ul className="mb-0 list-none space-y-3 pl-0 text-[.9375rem]">
            {catalogLinks.map((link) => (
              <li key={link.href}>
                <Link to={link.href} className={linkClass}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 bg-navy-dark">
        <div className="container flex flex-col gap-3 pb-36 pt-6 text-sm text-white/70 sm:flex-row sm:items-center sm:justify-between xl:pb-6">
          <p className="mb-0">
            <Link to="/login" className="text-inherit hover:text-inherit hover:no-underline">&copy;</Link>
            {` ${new Date().getFullYear()} a50passos`}
            <span aria-hidden="true" className="mx-2 text-white/30">·</span>
            Created by:{" "}
            <a href={SITE.author} className="font-semibold text-white underline decoration-teal decoration-2 underline-offset-4 hover:text-white">Fraguinha</a>
          </p>
          <a href="#" className={linkClass}>
            <ArrowUp aria-hidden="true" className="h-4 w-4" />
            Voltar ao topo
          </a>
        </div>
      </div>
    </footer>
  );
}
