import { useState } from "react";
import { Link, useLocation, useNavigate, type Location } from "react-router-dom";
import { LoginForm } from "../components/organisms";
import { AuthLayout } from "../components/templates";
import { useAuth } from "../contexts/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { errorMessage } from "../services";

export function LoginPage() {
  useDocumentTitle("Entrar");
  const { login, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as { from?: Location } | null)?.from?.pathname ?? "/";

  const handleSubmit = async ({ email, password }: { email: string; password: string }) => {
    if (!email.trim() || !password) {
      setError("Informe o e-mail e a senha.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Entrar"
      description={
        sessionExpired ? "Sua sessão expirou. Entre novamente para continuar." : "Use seu e-mail e senha para acessar suas tarefas."
      }
      footer={
        <>
          Não tem conta? <Link to="/cadastro">Criar conta</Link>
        </>
      }
    >
      <LoginForm submitting={submitting} error={error} onSubmit={handleSubmit} />
    </AuthLayout>
  );
}
