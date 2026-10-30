import * as Crypto from 'expo-crypto';

export const MIN_PASSWORD_LENGTH = 4;

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

const digest = (salt: string, password: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);

/** Retorna "salt:hash" para guardar no banco. */
export async function hashPassword(password: string): Promise<string> {
  const salt = toHex(Crypto.getRandomBytes(16));
  return `${salt}:${await digest(salt, password)}`;
}

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  if (!stored) return false;
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  return (await digest(salt, password)) === hash;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O/1/I para evitar confusão ao digitar

/** Código de emergência no formato XXXX-XXXX-XXXX-XXXX (16 caracteres, ~80 bits). */
export function generateRecoveryCode(): string {
  const bytes = Crypto.getRandomBytes(16);
  const chars = Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]);
  return [0, 4, 8, 12].map((i) => chars.slice(i, i + 4).join('')).join('-');
}

export const normalizeRecoveryCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');
