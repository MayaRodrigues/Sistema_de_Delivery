import { z } from 'zod';

/**
 * Schema de validação para produtos.
 */
export const produtoSchema = z.object({
  nome: z
    .string()
    .min(3, 'Nome deve ter pelo menos 3 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres'),
  descricao: z
    .string()
    .min(10, 'Descrição deve ter pelo menos 10 caracteres')
    .max(500, 'Descrição deve ter no máximo 500 caracteres'),
  preco: z.coerce
    .number()
    .positive('Preço deve ser positivo')
    .max(9999.99, 'Preço máximo é R$ 9.999,99'),
  categoriaId: z.coerce.number().positive('Categoria é obrigatória'),
  imagem: z.string().optional(),
  ativo: z.boolean().default(true),
});

export type ProdutoFormData = z.infer<typeof produtoSchema>;
