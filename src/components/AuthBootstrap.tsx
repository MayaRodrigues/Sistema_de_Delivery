import { useEffect, type PropsWithChildren } from 'react';

import { TelaSplash } from '@/components/ui/TelaSplash';
import { useAuthService } from '@/hooks/useServices';
import { useAuthStore } from '@/stores/authStore';
import { lerSessao, limparSessao } from '@/utils/sessao';

/**
 * Restaura a sessão salva antes de liberar a navegação.
 *
 * Sem esta barreira haveria um "flash de login": as rotas renderizariam com
 * `usuario = null` (porque a leitura do Secure Store é assíncrona), o guarda
 * mandaria o usuário para o login e, milissegundos depois, a sessão chegaria e
 * ele seria redirecionado de volta. Segurando a árvore até `inicializado`, o
 * roteador só decide quando já sabe quem está logado.
 *
 * O usuário é RELIDO DO BANCO pelo id salvo — a sessão guarda só a referência.
 * Assim, um perfil editado ou uma conta apagada refletem na próxima abertura.
 */
export function AuthBootstrap({ children }: PropsWithChildren) {
  const authService = useAuthService();
  const inicializado = useAuthStore((estado) => estado.inicializado);
  const restaurar = useAuthStore((estado) => estado.restaurar);

  useEffect(() => {
    let ativo = true;

    async function restaurarSessao() {
      try {
        const sessao = await lerSessao();
        if (!sessao) {
          if (ativo) restaurar(null);
          return;
        }

        const usuario = await authService.buscarPorId(sessao.usuarioId);

        // Sessão órfã: o usuário foi removido do banco desde o último login.
        if (!usuario) await limparSessao();

        if (ativo) restaurar(usuario);
      } catch (erro) {
        console.error('[Auth] Falha ao restaurar sessão', erro);
        // Em caso de falha, seguimos como deslogado: o app abre no login em vez
        // de travar na splash para sempre.
        if (ativo) restaurar(null);
      }
    }

    void restaurarSessao();

    return () => {
      ativo = false;
    };
  }, [authService, restaurar]);

  if (!inicializado) return <TelaSplash />;

  return <>{children}</>;
}
