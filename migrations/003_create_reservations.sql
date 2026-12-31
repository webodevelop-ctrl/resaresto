-- up
CREATE TABLE reservations (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  date date NOT NULL,
  slot_id integer NOT NULL REFERENCES slots (id),
  party_size integer NOT NULL CHECK (party_size >= 1),
  name text NOT NULL,
  -- Optional for the reservations taken by phone.
  email text,
  phone text NOT NULL,
  note text,
  status text NOT NULL DEFAULT 'booked'
    CHECK (status IN ('booked', 'arrived', 'no_show', 'cancelled')),
  -- Null until the cancellation link exists.
  cancel_token_hash text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX reservations_date_slot_id_idx ON reservations (date, slot_id);

-- down
-- Data loss: every reservation is deleted.
DROP TABLE reservations;
