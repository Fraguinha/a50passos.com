import { Helmet } from "react-helmet-async";
import { SITE } from "@/lib/constants";

interface SeoProps {
  title: string;
  description: string;
}

export default function Seo({ title, description }: SeoProps) {
  return (
    <Helmet>
      <title>{`${title} | ${SITE.name}`}</title>
      <meta name="description" content={description} />
    </Helmet>
  );
}
