// Tiny JSON-file "database": loads db.json once, writes it back after every change.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DB_PATH = fileURLToPath(new URL('./db.json', import.meta.url));

export function createDb(path = DB_PATH) {
  const data = JSON.parse(readFileSync(path, 'utf-8'));
  return {
    collection: (name) => data[name],
    save: () => writeFileSync(path, JSON.stringify(data, null, 2)),
  };
}

export const nextId = (prefix) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
