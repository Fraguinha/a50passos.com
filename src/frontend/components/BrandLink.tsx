import { Link } from "react-router-dom";
import { LOGO, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface BrandLinkProps {
  className?: string;
}

export default function BrandLink({ className }: BrandLinkProps) {
  return (
    <Link
      to="/"
      className={cn("inline-flex items-center gap-2.5 whitespace-nowrap text-white hover:text-white hover:no-underline", className)}
    >
      <img src={LOGO} alt="" width={36} height={36} className="h-9 w-9 rounded-lg bg-white object-contain p-0.5 shadow-soft" />
      <span className="text-[1.25rem] font-bold tracking-tight">{SITE.name}</span>
    </Link>
  );
}
