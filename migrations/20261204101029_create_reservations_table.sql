-- up
-- One row per reservation. `date` is a calendar day in Paris and the time comes
-- from the slot. The slot's weekday matching `date`, and the capacity of the
-- slot, are not enforced here: the application is responsible for both.
-- `cancel_token_hash` stays null when no cancellation link exists.
CREATE TABLE reservations (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slot_id integer NOT NULL
    CONSTRAINT reservations_slot_id_fkey REFERENCES slots (id),
  date date NOT NULL,
  party_size integer NOT NULL
    CONSTRAINT reservations_party_size_check CHECK (party_size BETWEEN 1 AND 1000),
  name text NOT NULL,
  email text,
  phone text NOT NULL,
  note text,
  status text NOT NULL DEFAULT 'confirmed'
    CONSTRAINT reservations_status_check
    CHECK (status IN ('confirmed', 'cancelled', 'arrived', 'no_show')),
  source text NOT NULL
    CONSTRAINT reservations_source_check CHECK (source IN ('online', 'phone')),
  cancel_token_hash text
    CONSTRAINT reservations_cancel_token_hash_key UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Serves the list of a day and the sum of covers per day and slot.
CREATE INDEX reservations_date_slot_id_idx ON reservations (date, slot_id);

-- down
-- Destructive: dropping the table deletes every reservation.
DROP INDEX reservations_date_slot_id_idx;
DROP TABLE reservations;
