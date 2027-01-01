-- up
-- The language the customer booked in: their emails will follow it.
ALTER TABLE reservations
  ADD COLUMN language text NOT NULL DEFAULT 'fr'
  CHECK (language IN ('fr', 'en'));

-- down
-- Data loss: the language of each reservation is deleted.
ALTER TABLE reservations DROP COLUMN language;
