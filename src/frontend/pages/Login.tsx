import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Seo from "@/components/Seo";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { LOGO } from "@/lib/constants";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate("/");
    } catch {
      setPassword("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Seo title="Página de Login" description="" />
      <Header />
      <main className="flex min-h-[calc(100vh-4rem)] items-center bg-mint py-12 text-center">
        <div className="container">
          <div className="mx-auto w-full max-w-[400px] rounded-lg bg-white px-6 py-10 shadow-lift ring-1 ring-black/5 sm:px-10">
            <form onSubmit={handleSubmit}>
              <img className="mx-auto mb-6 h-[72px] w-[72px] rounded-lg ring-1 ring-black/5" src={LOGO} alt="" width={72} height={72} />
              <h1 className="mb-6 text-[1.5rem] md:text-[1.75rem]">Please sign in</h1>
              <label htmlFor="inputEmail" className="sr-only">Email address</label>
              <Input
                id="inputEmail"
                name="email"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoFocus
              />
              <label htmlFor="inputPassword" className="sr-only">Password</label>
              <Input
                className="mt-3"
                id="inputPassword"
                name="password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <Button type="submit" size="lg" className="mt-6 w-full" disabled={isSubmitting}>
                Sign in
              </Button>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}
