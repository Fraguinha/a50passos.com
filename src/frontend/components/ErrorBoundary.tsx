import { Component, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { LOGO } from "@/lib/constants";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center bg-gradient-to-b from-light to-mint py-16">
          <div className="container text-center">
            <img className="mx-auto mb-8 h-24 w-24 rounded-lg bg-white shadow-card ring-1 ring-black/5" src={LOGO} alt="a50passos" width={96} height={96} />
            <p className="mb-2 text-[5rem] font-extrabold leading-none tracking-tight text-navy md:text-[6.5rem]">500</p>
            <span aria-hidden="true" className="accent-bar mx-auto mb-6" />
            <p className="mx-auto mb-8 max-w-md text-[1.125rem] text-gray-700 md:text-[1.25rem]">Ocorreu um erro inesperado.</p>
            <a href="/" className={buttonVariants({ size: "lg" })}>Voltar à página principal</a>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
