-- up
-- The team searches with name ILIKE '%text%': a B-tree index cannot serve a
-- pattern that starts with a wildcard, a trigram index can.
CREATE EXTENSION pg_trgm;

-- Blocks writes to reservations while it builds: CONCURRENTLY is not possible
-- here, because each migration runs in a transaction.
CREATE INDEX reservations_name_trgm_idx
  ON reservations USING gin (name gin_trgm_ops);

-- down
-- No data loss: only the index and the extension are removed.
DROP INDEX reservations_name_trgm_idx;

DROP EXTENSION pg_trgm;
