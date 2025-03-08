import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const catalogLinks = [
  { href: "/catalog/apartments/0", label: "Apartamentos" },
  { href: "/catalog/rooms/0", label: "Quartos" },
];

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout().catch(() => {});
    navigate("/");
  };

  return (
    <header>
      <nav className="relative flex flex-wrap items-center justify-between bg-navy px-4 py-2 shadow-bs-sm">
        <Link to="/" className="mr-4 inline-block whitespace-nowrap py-[.3125rem] text-[1.25rem] leading-[inherit] text-white hover:text-white hover:no-underline">
          a50passos
        </Link>
        {user && (
          <div>
            <ul className="mb-0 mr-auto flex list-none flex-col pl-0">
              <div className="relative inline-flex align-middle">
                <div className="mx-1">
                  <Button variant="danger" onClick={handleLogout}>
                    Logout
                  </Button>
                </div>
              </div>
            </ul>
          </div>
        )}
        <div className="relative">
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <a
                href="#"
                onClick={(event) => event.preventDefault()}
                className="block whitespace-nowrap px-4 py-2 text-white outline-none hover:text-teal hover:no-underline after:ml-[.255em] after:inline-block after:align-[.255em] after:border-x-[.3em] after:border-b-0 after:border-t-[.3em] after:border-x-transparent after:border-t-current after:content-['']"
              >
                Catálogo
              </a>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {catalogLinks.map((link) => (
                <DropdownMenuItem key={link.href} asChild>
                  <Link to={link.href}>{link.label}</Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/catalog/0">Todos</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
    </header>
  );
}
