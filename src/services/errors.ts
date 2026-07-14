/**
 * Erros de domínio.
 *
 * Diferenciam a falha ESPERADA (regra de negócio violada: e-mail já existe,
 * senha errada) da falha INESPERADA (banco corrompido, bug). A UI mostra a
 * `message` do AppError diretamente ao usuário — por isso toda mensagem aqui é
 * escrita em português, para pessoas, e nunca vaza detalhe técnico.
 */
export class AppError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class CredenciaisInvalidasError extends AppError {
  constructor() {
    // Mensagem genérica de propósito: dizer "este e-mail não existe" entregaria
    // a um atacante quais e-mails estão cadastrados (enumeração de usuários).
    super('E-mail ou senha incorretos.');
  }
}

export class EmailJaCadastradoError extends AppError {
  constructor() {
    super('Este e-mail já está cadastrado.');
  }
}

export class UsuarioNaoEncontradoError extends AppError {
  constructor() {
    super('Usuário não encontrado.');
  }
}

export class CupomInvalidoError extends AppError {
  constructor() {
    super('Cupom inválido ou inexistente.');
  }
}

export class CupomExpiradoError extends AppError {
  constructor() {
    super('Este cupom está expirado.');
  }
}

export class CupomValorMinimoError extends AppError {
  constructor(valorMinimo: string) {
    super(`Este cupom exige um pedido de no mínimo ${valorMinimo}.`);
  }
}

export class ProdutoNaoEncontradoError extends AppError {
  constructor() {
    super('Produto não encontrado ou indisponível.');
  }
}

export class PedidoVazioError extends AppError {
  constructor() {
    super('Adicione pelo menos um item ao pedido.');
  }
}

export class PedidoNaoEncontradoError extends AppError {
  constructor() {
    super('Pedido não encontrado.');
  }
}

export class EnderecoObrigatorioError extends AppError {
  constructor() {
    super('Informe o endereço de entrega.');
  }
}

/** Transição fora da máquina de estados (ex.: PRONTO → PENDENTE). */
export class TransicaoInvalidaError extends AppError {
  constructor(de: string, para: string) {
    super(`Não é possível mudar o status de "${de}" para "${para}".`);
  }
}

export class SemPermissaoError extends AppError {
  constructor(mensagem = 'Você não tem permissão para esta ação.') {
    super(mensagem);
  }
}

export class PedidoNaoEntregueError extends AppError {
  constructor() {
    super('Só é possível avaliar pedidos já entregues.');
  }
}

export class PedidoJaAvaliadoError extends AppError {
  constructor() {
    super('Este pedido já foi avaliado.');
  }
}

/** Traduz qualquer exceção em uma mensagem exibível ao usuário. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof AppError) return erro.message;
  console.error('[Erro inesperado]', erro);
  return 'Algo deu errado. Tente novamente.';
}
