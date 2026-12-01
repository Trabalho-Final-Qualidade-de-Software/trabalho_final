import { cx } from "../../lib/cx";
import { Icon } from "../atoms";

export interface ToastMessage {
  id: number;
  text: string;
  tone: "success" | "error";
}

export function Toast({ message }: { message: ToastMessage }) {
  return (
    <div className={cx("toast", message.tone === "error" && "toast--error")}>
      <Icon name={message.tone === "error" ? "alert" : "check"} />
      {message.text}
    </div>
  );
}

export function ToastRegion({ messages }: { messages: ToastMessage[] }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {messages.map((message) => (
        <Toast key={message.id} message={message} />
      ))}
    </div>
  );
}
