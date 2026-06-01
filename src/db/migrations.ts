/**
 * User-data schema changes go here via Dexie `version().stores()` calls in
 * database.ts. Static JSON content has no migration path by design: card and
 * deck IDs are stable, so content edits never touch IndexedDB progress.
 */
export const CURRENT_DB_VERSION = 1;
