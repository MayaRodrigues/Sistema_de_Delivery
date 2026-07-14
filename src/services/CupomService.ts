import type { ICupomRepository } from '@/repositories/ICupomRepository';
import type { Cupom } from '@/types';
import { formatarMoeda } from '@/utils/format';

import { CupomExpiradoError, CupomInvalidoError, CupomValorMinimoError } from './errors';

/**
 * Validação de cupons — RN-04.
 *
 * As três razões de recusa são erros DIFERENTES de propósito: "cupom expirado"
 * e "faltam R$ 12,00 para usar este cupom" orientam o usuário, enquanto um
 * genérico "cupom inválido" só o deixaria tentando de novo.
 */
export class CupomService {
  constructor(private readonly cupons: ICupomRepository) {}

  /**
   * Valida o cupom contra o subtotal atual do carrinho.
   * @throws CupomInvalidoError | CupomExpiradoError | CupomValorMinimoError
   */
  async validar(codigo: string, subtotal: number): Promise<Cupom> {
    const cupom = await this.cupons.buscarPorCodigo(codigo);

    // Cupom inexistente e cupom desativado dão a MESMA mensagem: revelar que o
    // código existe mas está desligado é informação que não ajuda o cliente.
    if (!cupom || !cupom.ativo) throw new CupomInvalidoError();

    if (this.estaExpirado(cupom)) throw new CupomExpiradoError();

    if (subtotal < cupom.valorMinimo) {
      throw new CupomValorMinimoError(formatarMoeda(cupom.valorMinimo));
    }

    return cupom;
  }

  /**
   * Compara apenas as DATAS (sem hora): um cupom válido até 31/12 vale o dia 31
   * inteiro, não até a meia-noite do dia 30.
   */
  private estaExpirado(cupom: Cupom): boolean {
    if (!cupom.validade) return false; // sem validade = não expira

    const hoje = new Date().toISOString().slice(0, 10); // 'AAAA-MM-DD'
    return cupom.validade.slice(0, 10) < hoje;
  }
}
