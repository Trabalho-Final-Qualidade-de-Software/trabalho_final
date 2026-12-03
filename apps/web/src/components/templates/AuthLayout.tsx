import type { ReactNode } from "react";
import { Logo, ThemeToggle } from "../atoms";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="auth-layout">
      <header className="auth-layout__head">
        <Logo to="/login" />
        <ThemeToggle compact />
      </header>
      <main className="auth-layout__main">
        <section className="auth" aria-labelledby="auth-title">
          <div className="auth__head">
            <h1 id="auth-title">{title}</h1>
            <p>{description}</p>
          </div>
          {children}
          <p className="auth__foot">{footer}</p>
        </section>
      </main>
      <footer className="auth-layout__foot">Trabalho final · Garantia da Qualidade de Software</footer>
    </div>
  );
}
