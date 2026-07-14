import { useSQLiteContext } from 'expo-sqlite';
import { useMemo } from 'react';

import { CategoriaRepository } from '@/repositories/CategoriaRepository';
import { CupomRepository } from '@/repositories/CupomRepository';
import { EnderecoRepository } from '@/repositories/EnderecoRepository';
import { PedidoRepository } from '@/repositories/PedidoRepository';
import { ProdutoRepository } from '@/repositories/ProdutoRepository';
import { PromocaoRepository } from '@/repositories/PromocaoRepository';
import { UsuarioRepository } from '@/repositories/UsuarioRepository';
import { AdminService } from '@/services/AdminService';
import { AuthService } from '@/services/AuthService';
import { CardapioService } from '@/services/CardapioService';
import { CupomService } from '@/services/CupomService';
import { PedidoService } from '@/services/PedidoService';
import { PerfilService } from '@/services/PerfilService';

/**
 * Composition root: é AQUI que as dependências são montadas.
 *
 * A conexão do banco vive no contexto do React (SQLiteProvider); repositórios e
 * serviços são classes puras que não sabem que o React existe. Estes hooks são
 * a costura entre os dois mundos — as telas pedem um serviço pronto e não
 * precisam saber que ele depende de um repositório, que depende de um banco.
 *
 * `useMemo` garante uma instância por conexão: sem ele, um novo serviço seria
 * criado a cada render, e o `useAsync` (que depende da identidade da função)
 * reexecutaria as consultas em loop.
 */

export function useAuthService(): AuthService {
  const db = useSQLiteContext();
  return useMemo(() => new AuthService(new UsuarioRepository(db)), [db]);
}

export function useCardapioService(): CardapioService {
  const db = useSQLiteContext();

  return useMemo(
    () => new CardapioService(new ProdutoRepository(db), new CategoriaRepository(db)),
    [db],
  );
}

export function useCupomService(): CupomService {
  const db = useSQLiteContext();
  return useMemo(() => new CupomService(new CupomRepository(db)), [db]);
}

/**
 * O PedidoService depende de outro SERVIÇO (CupomService), não só de
 * repositórios — porque revalidar o cupom no checkout é regra de negócio, e
 * duplicá-la aqui seria a receita para as duas versões divergirem.
 */
export function usePedidoService(): PedidoService {
  const db = useSQLiteContext();

  return useMemo(
    () =>
      new PedidoService(
        new PedidoRepository(db),
        new EnderecoRepository(db),
        new CupomService(new CupomRepository(db)),
      ),
    [db],
  );
}

export function usePerfilService(): PerfilService {
  const db = useSQLiteContext();

  return useMemo(
    () => new PerfilService(new UsuarioRepository(db), new EnderecoRepository(db)),
    [db],
  );
}

export function useAdminService(): AdminService {
  const db = useSQLiteContext();

  return useMemo(() => new AdminService(db), [db]);
}

export function useProdutoService(): ProdutoRepository {
  const db = useSQLiteContext();

  return useMemo(() => new ProdutoRepository(db), [db]);
}

export function useCategoriaService(): CategoriaRepository {
  const db = useSQLiteContext();

  return useMemo(() => new CategoriaRepository(db), [db]);
}

export function usePromocaoService(): PromocaoRepository {
  const db = useSQLiteContext();

  return useMemo(() => new PromocaoRepository(db), [db]);
}

export function useCupomAdminService(): CupomRepository {
  const db = useSQLiteContext();

  return useMemo(() => new CupomRepository(db), [db]);
}
