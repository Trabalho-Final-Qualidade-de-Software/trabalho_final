import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RegisterForm } from "../components/organisms";
import { AuthLayout } from "../components/templates";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { ApiError, errorMessage } from "../services";
import type { FieldErrors } from "../types/api";

export function RegisterPage() {
  useDocumentTitle("Criar conta");
  const { register } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const handleSubmit = async ({
    name,
    email,
    password,
  }: {
    name: string;
    email: string;
    password: string;
  }) => {
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      await register(name, email, password);
      notify("Conta criada. Bem-vindo ao Afazer.");
      navigate("/", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) setFieldErrors(err.details);
      else setError(errorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Criar conta"
      description="Todos os campos são obrigatórios."
      footer={
        <>
          Já tem conta? <Link to="/login">Entrar</Link>
        </>
      }
    >
      <RegisterForm submitting={submitting} error={error} fieldErrors={fieldErrors} onSubmit={handleSubmit} />
    </AuthLayout>
  );
}
