/**
 * Tiny nanoid replacement — no dependency needed for a 10-char ID.
 * Alphabet avoids visually ambiguous characters (0, O, I, l).
 */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'

export const nanoid = (size = 10): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(size)))
    .map((byte) => ALPHABET[byte % ALPHABET.length])
    .join('')
