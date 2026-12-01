import { ButtonLink } from "../components/atoms";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export function NotFoundPage() {
  useDocumentTitle("Página não encontrada");
  return (
    <main className="not-found">
      <h1>404</h1>
      <p>Esta página não existe ou foi movida.</p>
      <ButtonLink to="/" size="sm">
        Ir para as tarefas
      </ButtonLink>
    </main>
  );
}
