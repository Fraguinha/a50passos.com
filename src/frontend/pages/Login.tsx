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
      <main className="text-center">
        <div className="bg-light">
          <div className="container">
            <form className="mx-auto w-full max-w-[330px] p-6" onSubmit={handleSubmit}>
              <img className="my-6 h-[72px] w-[72px]" src={LOGO} alt="" width={72} height={72} />
              <h1 className="my-4 text-[1.75rem] font-normal">Please sign in</h1>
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
              <br />
              <label htmlFor="inputPassword" className="sr-only">Password</label>
              <Input
                id="inputPassword"
                name="password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <br />
              <Button type="submit" variant="primary" size="lg" className="block w-full" disabled={isSubmitting}>
                Sign in
              </Button>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}
