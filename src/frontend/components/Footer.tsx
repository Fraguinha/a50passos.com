import { Link } from "react-router-dom";
import { EnvelopeFillIcon, LinkedinIcon, PhoneFillIcon } from "@/components/icons";
import { SITE } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="bg-white py-12 text-gray-600 shadow-bs-sm">
      <div className="container">
        <h5>Contactos</h5>
        <ul className="list-none pl-0">
          <li>
            <a href={SITE.linkedin} className="link-style-light" target="_blank" rel="noreferrer noopener">
              <LinkedinIcon /> a50passos
            </a>
          </li>
          <li>
            <a href={SITE.emailHref} className="link-style-light">
              <EnvelopeFillIcon /> {SITE.email}
            </a>
          </li>
          <li>
            <a href={SITE.phoneHref} className="link-style-light">
              <PhoneFillIcon /> {SITE.phone}
            </a>
          </li>
        </ul>
      </div>
      <div className="container">
        <p className="float-right">
          <br />
          <a className="link-style-light" href="#">Voltar ao topo</a>
        </p>
        <p>
          <Link to="/login" className="text-gray-600 no-underline hover:text-[#494f54] hover:no-underline">&copy;</Link>
          {` ${new Date().getFullYear()} a50passos`}
          <br />
          Created by:{" "}
          <a href={SITE.author} className="link-style-light no-underline hover:no-underline">Fraguinha</a>
        </p>
      </div>
    </footer>
  );
}
