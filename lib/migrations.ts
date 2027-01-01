/** The migration files not applied yet, in the order to apply them. */
export function getPendingMigrations(
  files: string[],
  applied: string[],
): string[] {
  return files
    .filter((file) => file.endsWith(".sql") && !applied.includes(file))
    .sort();
}

/** Splits a migration file into its `-- up` and `-- down` blocks. */
export function parseMigration(sql: string): { up: string; down: string } {
  const match =
    /^-- up[ \t]*\r?\n([\s\S]*?)^-- down[ \t]*(?:\r?\n|$)([\s\S]*)$/m.exec(sql);
  if (!match) {
    throw new Error('Expected a "-- up" block followed by a "-- down" block');
  }
  const up = match[1].trim();
  const down = match[2].trim();
  if (!up) {
    throw new Error('The "-- up" block is empty');
  }
  return { up, down };
}
