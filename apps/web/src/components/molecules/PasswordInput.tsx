import { useState, type InputHTMLAttributes } from "react";
import { Button, Input } from "../atoms";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size">;

export function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-field">
      <Input {...props} type={visible ? "text" : "password"} />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        iconOnly
        icon={visible ? "eyeOff" : "eye"}
        aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
        aria-pressed={visible}
        onClick={() => setVisible((current) => !current)}
      />
    </div>
  );
}
