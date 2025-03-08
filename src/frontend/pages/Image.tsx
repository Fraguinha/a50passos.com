import { Link, useParams } from "react-router-dom";
import Seo from "@/components/Seo";
import { houseImageUrl, houseUrl } from "@/lib/utils";

export default function Image() {
  const { id = "", number = "" } = useParams();

  return (
    <main>
      <Seo title={`Photo ${number}`} description="" />
      <div className="my-0 bg-white py-4 text-center">
        <Link className="link-style-light" to={houseUrl(id)}>Fechar</Link>
      </div>
      <div className="text-center">
        <img src={houseImageUrl(id, number)} alt={`photo${number}`} className="h-auto max-w-full" />
      </div>
    </main>
  );
}
