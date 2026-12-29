import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { PAGINATION, PAGINATION_MOBILE } from "@/lib/constants";
import { cn, paginationPages } from "@/lib/utils";

interface PaginationProps {
  url: string;
  search?: string;
  current: number;
  pages: number;
}

const linkClass =
  "flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-[.9375rem] font-semibold leading-none transition-[color,background-color,box-shadow] duration-150";

const iconClass = "h-4 w-4";

interface PageItemProps {
  to?: string;
  active?: boolean;
  label?: string;
  className?: string;
  children: ReactNode;
}

function PageItem({ to, active, label, className, children }: PageItemProps) {
  if (active) {
    return (
      <li className={className}>
        <a aria-current="page" className={cn(linkClass, "bg-navy text-white shadow-card hover:no-underline")}>{children}</a>
      </li>
    );
  }
  if (to === undefined) {
    return (
      <li className={className}>
        <a aria-label={label} aria-disabled="true" className={cn(linkClass, "pointer-events-none cursor-auto text-gray-600 opacity-50")}>{children}</a>
      </li>
    );
  }
  return (
    <li className={className}>
      <Link
        to={to}
        aria-label={label}
        className={cn(linkClass, "bg-white text-navy shadow-soft ring-1 ring-black/5 hover:bg-mint/60 hover:text-navy hover:no-underline")}
      >
        {children}
      </Link>
    </li>
  );
}

export default function Pagination({ url, search = "", current, pages }: PaginationProps) {
  if (pages <= 1) return null;

  const pageUrl = (page: number) => `${url}/${page}${search}`;
  const mobilePages = new Set(paginationPages(current, pages, PAGINATION_MOBILE));

  return (
    <nav aria-label="Paginação" className="container pb-16">
      <ul className="mb-0 flex list-none flex-nowrap items-center justify-center gap-1.5 pl-0 text-center sm:flex-wrap sm:gap-2">
        <PageItem to={current === 0 ? undefined : pageUrl(0)} label="Primeira página">
          <ChevronsLeft aria-hidden="true" className={iconClass} />
        </PageItem>
        <PageItem to={current > 0 ? pageUrl(current - 1) : undefined} label="Página anterior">
          <ChevronLeft aria-hidden="true" className={iconClass} />
        </PageItem>
        {paginationPages(current, pages, PAGINATION).map((i) => (
          <PageItem key={i} to={pageUrl(i - 1)} active={i - 1 === current} className={cn(!mobilePages.has(i) && "hidden sm:block")}>
            {i}
          </PageItem>
        ))}
        <PageItem to={current < pages - 1 ? pageUrl(current + 1) : undefined} label="Página seguinte">
          <ChevronRight aria-hidden="true" className={iconClass} />
        </PageItem>
        <PageItem to={current === pages - 1 ? undefined : pageUrl(pages - 1)} label="Última página">
          <ChevronsRight aria-hidden="true" className={iconClass} />
        </PageItem>
      </ul>
      <p className="mb-0 mt-3 text-center text-sm text-gray-600">
        Página {current + 1} de {pages}
      </p>
    </nav>
  );
}
