import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Building2, BedDouble, LayoutGrid, LogIn, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import BrandLink from "@/components/BrandLink";
import { useAuth } from "@/hooks/use-auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Section = "rooms" | "apartments" | "all";

const catalogLinks: { href: string; label: string; section: Section; icon: LucideIcon }[] = [
  { href: "/catalog/rooms/0", label: "Quartos", section: "rooms", icon: BedDouble },
  { href: "/catalog/apartments/0", label: "Apartamentos", section: "apartments", icon: Building2 },
  { href: "/catalog/0", label: "Todos", section: "all", icon: LayoutGrid },
];

function currentSection(pathname: string): Section | null {
  const [, root, segment] = pathname.split("/");
  if (root !== "catalog") return null;
  return segment === "rooms" || segment === "apartments" ? segment : "all";
}

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const section = currentSection(pathname);
  const onLogin = pathname === "/login";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await logout().catch(() => {});
    navigate("/");
  };

  return (
    <header className="on-dark sticky top-0 z-40 bg-navy shadow-[0_1px_0_rgb(255_255_255/0.06),0_4px_16px_rgb(16_30_46/0.25)]">
      <nav aria-label="Principal" className="container flex h-16 items-center justify-between gap-4">
        <BrandLink />
        <ul className="mb-0 hidden list-none items-center gap-1 rounded-full bg-white/[.06] p-1 pl-1 ring-1 ring-white/10 md:flex">
          {catalogLinks.map((link) => {
            const active = section === link.section;
            return (
              <li key={link.href}>
                <Link
                  to={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-full px-4 py-1.5 text-[.9375rem] font-medium transition-colors duration-150 hover:no-underline",
                    active ? "bg-teal text-white hover:text-white" : "text-white/80 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <link.icon aria-hidden="true" className="h-4 w-4" />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            {user ? (
              <Button variant="outline-light" size="sm" onClick={handleLogout}>
                <LogOut aria-hidden="true" className="h-4 w-4" />
                Logout
              </Button>
            ) : (
              <Link
                to="/login"
                aria-current={onLogin ? "page" : undefined}
                className={cn(buttonVariants({ variant: onLogin ? "teal" : "outline-light", size: "sm" }))}
              >
                <LogIn aria-hidden="true" className="h-4 w-4" />
                Entrar
              </Link>
            )}
          </div>
          <button
            type="button"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-white transition-colors duration-150 hover:bg-white/10 md:hidden"
          >
            {open ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
          </button>
        </div>
      </nav>
      {open && (
        <div
          id="mobile-menu"
          className="border-t border-white/10 bg-navy animate-in fade-in-0 slide-in-from-top-2 duration-200 md:hidden"
        >
          <div className="container py-3">
            <ul className="mb-3 list-none space-y-1 pl-0">
              {catalogLinks.map((link) => {
                const active = section === link.section;
                return (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-3 text-base font-medium transition-colors duration-150 hover:no-underline",
                        active ? "bg-teal text-white hover:text-white" : "text-white/85 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <link.icon aria-hidden="true" className="h-5 w-5" />
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-white/10 pt-3">
              {user ? (
                <Button variant="outline-light" className="w-full" onClick={handleLogout}>
                  <LogOut aria-hidden="true" className="h-4 w-4" />
                  Logout
                </Button>
              ) : (
                <Link
                  to="/login"
                  aria-current={onLogin ? "page" : undefined}
                  className={cn(buttonVariants({ variant: onLogin ? "teal" : "outline-light" }), "w-full")}
                >
                  <LogIn aria-hidden="true" className="h-4 w-4" />
                  Entrar
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
