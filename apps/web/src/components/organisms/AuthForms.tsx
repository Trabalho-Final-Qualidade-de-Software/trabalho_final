import { useState, type FormEvent } from "react";
import type { FieldErrors } from "../../types/api";
import { Button, Input } from "../atoms";
import { Alert, FormField } from "../molecules";

interface LoginFormProps {
  submitting: boolean;
  error?: string | null;
  onSubmit: (values: { email: string; password: string }) => void;
}

export function LoginForm({ submitting, error, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ email, password });
  };

  return (
    <form noValidate onSubmit={handleSubmit} aria-label="Entrar">
      {error && <Alert>{error}</Alert>}
      <FormField label="E-mail">
        {(field) => (
          <Input
            {...field}
            type="email"
            autoComplete="email"
            placeholder="nome@exemplo.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        )}
      </FormField>
      <FormField label="Senha">
        {(field) => (
          <Input
            {...field}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}
      </FormField>
      <Button type="submit" variant="primary" block loading={submitting}>
        {submitting ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}

interface RegisterFormProps {
  submitting: boolean;
  error?: string | null;
  fieldErrors?: FieldErrors;
  onSubmit: (values: { name: string; email: string; password: string }) => void;
}

const PASSWORD_HINT = "Mínimo de 8 caracteres, com letras e números.";

function validatePassword(password: string): string | undefined {
  if (password.length < 8) return "A senha precisa ter pelo menos 8 caracteres.";
  if (!/[A-Za-z]/.test(password)) return "A senha precisa ter pelo menos uma letra.";
  if (!/\d/.test(password)) return "A senha precisa ter pelo menos um número.";
  return undefined;
}

export function RegisterForm({ submitting, error, fieldErrors = {}, onSubmit }: RegisterFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localErrors, setLocalErrors] = useState<FieldErrors>({});
  const errors = { ...fieldErrors, ...localErrors };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found: FieldErrors = {};
    if (name.trim().length < 2) found.name = ["O nome precisa ter pelo menos 2 caracteres."];
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = ["Informe um e-mail válido."];
    const passwordError = validatePassword(password);
    if (passwordError) found.password = [passwordError];
    setLocalErrors(found);
    if (Object.keys(found).length === 0) onSubmit({ name: name.trim(), email: email.trim(), password });
  };

  return (
    <form noValidate onSubmit={handleSubmit} aria-label="Criar conta">
      {error && <Alert>{error}</Alert>}
      <FormField label="Nome" error={errors.name?.[0]}>
        {(field) => (
          <Input {...field} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        )}
      </FormField>
      <FormField label="E-mail" error={errors.email?.[0]}>
        {(field) => (
          <Input
            {...field}
            type="email"
            autoComplete="email"
            placeholder="nome@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        )}
      </FormField>
      <FormField label="Senha" hint={PASSWORD_HINT} error={errors.password?.[0]}>
        {(field) => (
          <Input
            {...field}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}
      </FormField>
      <Button type="submit" variant="primary" block loading={submitting}>
        Criar conta
      </Button>
    </form>
  );
}
