import { z } from 'zod';

/**
 * Schemas de validação dos formulários de autenticação.
 *
 * O Zod é a fonte única da verdade: o React Hook Form valida com ele e o
 * TypeScript infere os tipos do formulário a partir dele (`z.infer`). Mudar uma
 * regra aqui atualiza validação e tipagem ao mesmo tempo — não há como um sair
 * de sincronia com o outro.
 */

const email = z
  .string()
  .min(1, 'Informe o e-mail')
  .email('E-mail inválido')
  .transform((valor) => valor.trim().toLowerCase());

const senha = z.string().min(6, 'A senha deve ter no mínimo 6 caracteres');

export const loginSchema = z.object({
  email,
  senha: z.string().min(1, 'Informe a senha'),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const cadastroSchema = z
  .object({
    nome: z.string().min(3, 'Informe seu nome completo').max(80, 'Nome muito longo'),
    email,
    telefone: z
      .string()
      .min(10, 'Telefone inválido')
      .regex(/^[\d\s()\-+]+$/, 'Use apenas números e os símbolos ( ) - +'),
    senha,
    confirmarSenha: z.string(),
  })
  // `refine` valida o objeto inteiro — necessário porque a regra cruza dois campos.
  .refine((dados) => dados.senha === dados.confirmarSenha, {
    message: 'As senhas não conferem',
    path: ['confirmarSenha'], // exibe o erro no campo certo
  });
export type CadastroForm = z.infer<typeof cadastroSchema>;

export const recuperarSenhaSchema = z
  .object({
    email,
    novaSenha: senha,
    confirmarSenha: z.string(),
  })
  .refine((dados) => dados.novaSenha === dados.confirmarSenha, {
    message: 'As senhas não conferem',
    path: ['confirmarSenha'],
  });
export type RecuperarSenhaForm = z.infer<typeof recuperarSenhaSchema>;
