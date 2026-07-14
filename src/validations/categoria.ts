import { z } from 'zod';

/**
 * Schema de validação para categorias.
 */
export const categoriaSchema = z.object({
  nome: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(50, 'Nome deve ter no máximo 50 caracteres'),
  icone: z.string().optional(),
  ativo: z.boolean().default(true),
});

export type CategoriaFormData = z.infer<typeof categoriaSchema>;
