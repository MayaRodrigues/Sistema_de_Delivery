import * as Crypto from 'expo-crypto';

/**
 * Hash de senhas.
 *
 * Estratégia: `SHA-256(salt + senha)`, com um salt aleatório de 16 bytes por
 * usuário. O salt garante que duas pessoas com a mesma senha tenham hashes
 * diferentes, inutilizando ataques por rainbow table.
 *
 * Nota acadêmica: em produção o correto seria um KDF lento (bcrypt/argon2),
 * que encarece o ataque por força bruta. Nenhum deles roda em JS puro no Expo
 * Go sem código nativo, então SHA-256 + salt é o teto viável aqui — e já é
 * incomparavelmente melhor que armazenar a senha em texto plano.
 */

const SALT_BYTES = 16;

/** Converte bytes em hexadecimal (o SQLite guarda como TEXT). */
function bytesParaHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function gerarSalt(): string {
  return bytesParaHex(Crypto.getRandomBytes(SALT_BYTES));
}

export async function gerarHash(senha: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, salt + senha);
}

/**
 * Confere a senha informada contra o hash armazenado.
 * Recalcula o hash com o mesmo salt e compara — o hash original nunca é revertido.
 */
export async function verificarSenha(
  senha: string,
  salt: string,
  hashEsperado: string,
): Promise<boolean> {
  const hash = await gerarHash(senha, salt);
  return hash === hashEsperado;
}
