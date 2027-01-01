-- up
-- The phone in one format (+33612345678), next to the number as it was typed.
-- Null when the typed number is incomplete.
ALTER TABLE reservations
  ADD COLUMN phone_e164 text
    CONSTRAINT reservations_phone_e164_check
    CHECK (phone_e164 ~ '^\+[1-9][0-9]{7,14}$');

-- down
-- No data loss: "phone" still holds every number as it was typed.
ALTER TABLE reservations DROP COLUMN phone_e164;
