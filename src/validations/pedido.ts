import { z } from 'zod';

import { FormaPagamento } from '@/types';

/** Reaproveitado no checkout e na edição de perfil. */
export const enderecoSchema = z.object({
  rua: z.string().min(3, 'Informe a rua').max(120),
  numero: z.string().min(1, 'Informe o número').max(10),
  bairro: z.string().min(2, 'Informe o bairro').max(60),
  cidade: z.string().min(2, 'Informe a cidade').max(60),
  estado: z
    .string()
    .length(2, 'Use a sigla do estado (ex.: SP)')
    .regex(/^[A-Za-z]{2}$/, 'Use apenas letras')
    // O CHECK do banco exige exatamente 2 caracteres; normalizamos aqui.
    .transform((valor) => valor.toUpperCase()),
  cep: z.string().regex(/^\d{5}-?\d{3}$/, 'CEP inválido (ex.: 13010-000)'),
});
export type EnderecoForm = z.infer<typeof enderecoSchema>;

export const checkoutSchema = enderecoSchema.extend({
  // `z.enum` sobre os valores do enum: o formulário não consegue enviar uma
  // forma de pagamento que o CHECK do banco recusaria.
  formaPagamento: z.enum(
    Object.values(FormaPagamento) as [FormaPagamento, ...FormaPagamento[]],
    { message: 'Escolha a forma de pagamento' },
  ),
});
export type CheckoutForm = z.infer<typeof checkoutSchema>;

export const perfilSchema = z.object({
  nome: z.string().min(3, 'Informe seu nome completo').max(80),
  telefone: z
    .string()
    .min(10, 'Telefone inválido')
    .regex(/^[\d\s()\-+]+$/, 'Use apenas números e os símbolos ( ) - +'),
});
export type PerfilForm = z.infer<typeof perfilSchema>;

export const avaliacaoSchema = z.object({
  notaPedido: z
    .number()
    .int()
    .min(1, 'Dê uma nota de 1 a 5 para o pedido')
    .max(5),
  notaEntregador: z.number().int().min(1).max(5).nullable(),
  comentario: z.string().max(300, 'Comentário muito longo').nullable(),
});
export type AvaliacaoForm = z.infer<typeof avaliacaoSchema>;
