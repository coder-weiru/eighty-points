/**
 * The list of every table, so the author can see and delete them all. One instance (named "all").
 * A table is added when it is created and removed when it is deleted or expires. Tables created before
 * the directory existed are not in it.
 */
import { DurableObject } from 'cloudflare:workers';

export type DirectoryEntry = { code: string; createdAt: number; testMode: boolean };

export class Directory extends DurableObject<object> {
  constructor(ctx: DurableObjectState, env: object) {
    super(ctx, env);
    ctx.storage.sql.exec(`CREATE TABLE IF NOT EXISTS tables (code TEXT PRIMARY KEY, created_at INTEGER NOT NULL, test INTEGER NOT NULL DEFAULT 0)`);
  }

  add(code: string, createdAt: number, testMode: boolean): void {
    this.ctx.storage.sql.exec(`INSERT OR REPLACE INTO tables (code, created_at, test) VALUES (?, ?, ?)`, code, createdAt, testMode ? 1 : 0);
  }

  remove(code: string): void {
    this.ctx.storage.sql.exec(`DELETE FROM tables WHERE code = ?`, code);
  }

  list(): DirectoryEntry[] {
    return this.ctx.storage.sql
      .exec<{ code: string; created_at: number; test: number }>(`SELECT code, created_at, test FROM tables ORDER BY created_at DESC`)
      .toArray()
      .map((r) => ({ code: r.code, createdAt: r.created_at, testMode: r.test === 1 }));
  }
}
