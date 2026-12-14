/** Table codes: 6 characters without look-alikes (no 0, 1, I, L, O). See docs/design/invites-identity.md. */
export const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const CODE_PATTERN = /^[2-9A-HJKMNP-Z]{6}$/;

export function newCode(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  let code = '';
  while (code.length < 6) {
    for (const b of random(8)) {
      // 248 = 8 * 31: reject the top values so every character is equally likely.
      if (b < 248 && code.length < 6) code += CODE_ALPHABET[b % 31];
    }
  }
  return code;
}
