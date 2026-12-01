import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { ToastRegion, type ToastMessage } from "../components/molecules";

type Notify = (text: string, tone?: ToastMessage["tone"]) => void;

const ToastContext = createContext<Notify | null>(null);

const DURATION_MS = 3500;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ToastMessage[]>([]);
  const nextId = useRef(1);

  const notify = useCallback<Notify>((text, tone = "success") => {
    const id = nextId.current++;
    setMessages((current) => [...current.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setMessages((current) => current.filter((m) => m.id !== id)), DURATION_MS);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <ToastRegion messages={messages} />
    </ToastContext.Provider>
  );
}

export function useToast(): Notify {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast precisa estar dentro de <ToastProvider>.");
  return context;
}
