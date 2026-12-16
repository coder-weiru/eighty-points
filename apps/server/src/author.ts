/** Whether a key is the author's, compared by hash so the time taken doesn't give the key away. */
export async function isAuthor(env: { AUTHOR_KEY?: string }, key: unknown): Promise<boolean> {
  if (!env.AUTHOR_KEY || typeof key !== 'string' || !key) return false;
  const hash = async (v: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
  const [a, b] = await Promise.all([hash(key), hash(env.AUTHOR_KEY)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}
