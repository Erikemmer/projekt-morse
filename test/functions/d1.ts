/**
 * Ein D1-Ersatz fuer Tests: echtes SQLite (node:sqlite), echtes Schema.
 *
 * Nachgebaut ist genau die Flaeche, die die Handler benutzen -- `prepare`,
 * `bind`, `first`, `run`, `batch`. Kein Mock, der Aufrufe zaehlt: die Tests
 * sollen an Zeilen in der Datenbank ablesen, was passiert ist, und das Schema
 * (Primaerschluessel, Fremdschluessel) soll dabei mitpruefen.
 *
 * Die Tests liegen bewusst **ausserhalb** von functions/: Cloudflare Pages
 * liest jede Datei dort als moegliche Route, und diese hier brauchen Node
 * (node:sqlite, vitest). Sie gehoeren auch zu keinem tsconfig -- unter
 * functions/ gelten die Workers-Typen, hier die von Node, und beide zusammen
 * widersprechen sich. Vitest uebersetzt sie selbst, ohne Typpruefung.
 */

import { readFileSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

const SCHEMA = readFileSync(
  new URL('../../migrations/0001_accounts.sql', import.meta.url),
  'utf8',
);

class FakeStatement {
  constructor(
    private readonly db: DatabaseSync,
    private readonly sql: string,
    private readonly args: SQLInputValue[] = [],
  ) {}

  bind(...args: SQLInputValue[]): FakeStatement {
    return new FakeStatement(this.db, this.sql, args);
  }

  /** Wie D1: die erste Zeile oder `null`, nie `undefined`. */
  async first<T>(): Promise<T | null> {
    const row = this.db.prepare(this.sql).get(...this.args);
    return row === undefined ? null : ({ ...row } as T);
  }

  /** Wie D1: `meta.changes` ist die Zahl der wirklich geaenderten Zeilen. */
  async run(): Promise<{ success: true; meta: { changes: number } }> {
    return { success: true, meta: { changes: this.execute() } };
  }

  execute(): number {
    return Number(this.db.prepare(this.sql).run(...this.args).changes);
  }
}

export interface TestDb {
  prepare(sql: string): FakeStatement;
  batch(statements: FakeStatement[]): Promise<{ success: true }[]>;
  /** Die Zeilen einer Tabelle -- zum Nachsehen im Test, nicht fuer Handler. */
  rows(table: string): Record<string, unknown>[];
  /** Roh-SQL fuer Testvorbereitung (Zeilen anlegen, Fehler provozieren). */
  exec(sql: string): void;
}

export function createTestDb(): TestDb {
  const db = new DatabaseSync(':memory:');
  // D1 erzwingt Fremdschluessel; SQLite tut das nur auf Zuruf.
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(SCHEMA);

  return {
    prepare: (sql) => new FakeStatement(db, sql),
    // Wie D1: alles oder nichts. Ein Fehler rollt den ganzen Stapel zurueck.
    async batch(statements) {
      db.exec('BEGIN');
      try {
        for (const statement of statements) statement.execute();
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      return statements.map(() => ({ success: true }));
    },
    rows: (table) => db.prepare(`SELECT * FROM ${table}`).all().map((row) => ({ ...row })),
    exec: (sql) => db.exec(sql),
  };
}
