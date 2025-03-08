import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import Seo from "@/components/Seo";
import { buttonVariants } from "@/components/ui/button";
import { LOGO } from "@/lib/constants";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center bg-gradient-to-b from-light to-mint py-16">
      <Seo title="404 - Página não encontrada" description="A página solicitada não foi encontrada." />
      <div className="container text-center">
        <img className="mx-auto mb-8 h-24 w-24 rounded-lg bg-white shadow-card ring-1 ring-black/5" src={LOGO} alt="a50passos" width={96} height={96} />
        <p className="mb-2 text-[5rem] font-extrabold leading-none tracking-tight text-navy md:text-[6.5rem]">404</p>
        <span aria-hidden="true" className="accent-bar mx-auto mb-6" />
        <p className="mx-auto mb-8 max-w-md text-[1.125rem] text-gray-700 md:text-[1.25rem]">A página solicitada não foi encontrada.</p>
        <Link to="/" className={buttonVariants({ size: "lg" })}>
          <Home aria-hidden="true" className="h-4 w-4" />
          Voltar à página principal
        </Link>
      </div>
    </main>
  );
}
