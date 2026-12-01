import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce
    .number({ error: "Identificador inválido." })
    .int("Identificador inválido.")
    .positive("Identificador inválido."),
});
