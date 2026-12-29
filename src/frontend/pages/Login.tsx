import { Navigate, useSearchParams } from "react-router-dom";
import Seo from "@/components/Seo";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { API_ENDPOINTS, LOGO } from "@/lib/constants";

function getErrorMessage(error: string | null): string | null {
  if (!error) return null;
  if (error === "forbidden" || error === "access_denied") {
    return "Your account does not have access to this application.";
  }
  return "Single sign-on failed. Please try again.";
}

export default function Login() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const error = searchParams.get("error");
  const errorMessage = getErrorMessage(error);
  const isForbidden = error === "forbidden" || error === "access_denied";

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <Seo title="Página de Login" description="" />
      <Header />
      <main className="flex min-h-[calc(100vh-4rem)] items-center bg-mint py-12 text-center">
        <div className="container">
          <div className="mx-auto w-full max-w-[400px] rounded-lg bg-white px-6 py-10 shadow-lift ring-1 ring-black/5 sm:px-10">
            <img className="mx-auto mb-6 h-[72px] w-[72px] rounded-lg ring-1 ring-black/5" src={LOGO} alt="" width={72} height={72} />
            <h1 className="mb-6 text-[1.5rem] md:text-[1.75rem]">Please sign in</h1>
            {errorMessage && (
              <p role="alert" className="mb-4 rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
                {errorMessage}
              </p>
            )}
            <Button asChild size="lg" className="mt-2 w-full">
              <a href={API_ENDPOINTS.LOGIN}>Sign in with SSO</a>
            </Button>
            {isForbidden && (
              <Button asChild variant="outline" size="lg" className="mt-3 w-full">
                <a href="/api/auth/sso-logout">Switch account</a>
              </Button>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
