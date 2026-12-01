import { useId, useState, type FormEvent } from "react";
import { CATEGORY_COLORS, type CategoryColor } from "../../types/api";
import { Button, Input, Label, Swatch } from "../atoms";

interface CategoryFormProps {
  submitting: boolean;
  error?: string | null;
  onSubmit: (values: { name: string; color: CategoryColor }) => Promise<boolean>;
}

export function CategoryForm({ submitting, error, onSubmit }: CategoryFormProps) {
  const id = useId();
  const [name, setName] = useState("");
  const [color, setColor] = useState<CategoryColor>("blue");
  const [localError, setLocalError] = useState<string | null>(null);
  const message = localError ?? error;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length === 0) {
      setLocalError("Informe o nome da categoria.");
      return;
    }
    setLocalError(null);
    if (await onSubmit({ name: name.trim(), color })) setName("");
  };

  return (
    <form className="field" noValidate onSubmit={handleSubmit} aria-label="Criar categoria">
      <Label htmlFor={id}>Nova categoria</Label>
      <div className="cat-new">
        <Input
          id={id}
          placeholder="Nome da categoria"
          maxLength={40}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setLocalError(null);
          }}
          {...(message ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {})}
        />
        <fieldset className="swatches">
          <legend className="sr-only">Cor</legend>
          {CATEGORY_COLORS.map((c) => (
            <Swatch
              key={c}
              name={`${id}-color`}
              color={c}
              checked={color === c}
              onChange={() => setColor(c)}
            />
          ))}
        </fieldset>
        <Button type="submit" variant="primary" loading={submitting}>
          Adicionar
        </Button>
      </div>
      {message && (
        <span className="field__error" id={`${id}-error`}>
          {message}
        </span>
      )}
    </form>
  );
}
