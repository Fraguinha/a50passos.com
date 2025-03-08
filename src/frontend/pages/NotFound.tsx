import { Link } from "react-router-dom";
import Seo from "@/components/Seo";

export default function NotFound() {
  return (
    <main>
      <Seo title="404 - Página não encontrada" description="A página solicitada não foi encontrada." />
      <div className="flex min-h-screen flex-row items-center">
        <div className="container">
          <div className="row justify-center">
            <div className="relative w-full px-[15px] text-center">
              <span className="display-1 block">404</span>
              <div className="lead mb-6">A página solicitada não foi encontrada.</div>
              <Link to="/" className="link-style-light">Voltar à página principal</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
