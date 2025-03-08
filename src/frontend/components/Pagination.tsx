import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronBarLeftIcon, ChevronBarRightIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { PAGINATION } from "@/lib/constants";
import { cn, paginationPages } from "@/lib/utils";

interface PaginationProps {
  url: string;
  current: number;
  pages: number;
}

const linkClass =
  "relative -ml-px block border border-gray-300 bg-white px-3 py-2 leading-[1.25] text-navy group-first:ml-0 group-first:rounded-l-bs group-last:rounded-r-bs";

function PageItem({ to, active, children }: { to?: string; active?: boolean; children: ReactNode }) {
  if (active) {
    return (
      <li className="group">
        <a className={cn(linkClass, "z-[3] border-navy bg-navy text-white")}>{children}</a>
      </li>
    );
  }
  if (to === undefined) {
    return (
      <li className="group">
        <a className={cn(linkClass, "pointer-events-none cursor-auto")}>{children}</a>
      </li>
    );
  }
  return (
    <li className="group">
      <Link to={to} className={cn(linkClass, "hover:z-[2] hover:bg-gray-200 hover:text-navy hover:no-underline")}>
        {children}
      </Link>
    </li>
  );
}

export default function Pagination({ url, current, pages }: PaginationProps) {
  if (pages <= 1) return null;

  return (
    <div className="container">
      <ul className="flex list-none justify-center rounded-bs pl-0 text-center">
        <PageItem to={current === 0 ? undefined : `${url}/0`}>
          <span aria-hidden="true"><ChevronBarLeftIcon /></span>
        </PageItem>
        <PageItem to={current > 0 ? `${url}/${current - 1}` : undefined}>
          <span aria-hidden="true"><ChevronLeftIcon /></span>
        </PageItem>
        {paginationPages(current, pages, PAGINATION).map((i) => (
          <PageItem key={i} to={`${url}/${i - 1}`} active={i - 1 === current}>
            {i}
          </PageItem>
        ))}
        <PageItem to={current < pages - 1 ? `${url}/${current + 1}` : undefined}>
          <span aria-hidden="true"><ChevronRightIcon /></span>
        </PageItem>
        <PageItem to={current === pages - 1 ? undefined : `${url}/${pages - 1}`}>
          <span aria-hidden="true"><ChevronBarRightIcon /></span>
        </PageItem>
      </ul>
    </div>
  );
}
