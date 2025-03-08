import { Component, type ReactNode } from "react";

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
        <main>
          <div className="flex min-h-screen flex-row items-center">
            <div className="container text-center">
              <span className="display-1 block">500</span>
              <div className="lead mb-6">Ocorreu um erro inesperado.</div>
              <a href="/" className="link-style-light">Voltar à página principal</a>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
