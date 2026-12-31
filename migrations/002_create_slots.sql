-- up
-- "time" is text ("20:00"): a slot is a label, never an instant to convert.
CREATE TABLE slots (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  time text NOT NULL UNIQUE CHECK (time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  capacity integer NOT NULL DEFAULT 10 CHECK (capacity >= 0)
);

INSERT INTO slots (time) VALUES
  ('12:00'), ('12:30'), ('13:00'), ('13:30'),
  ('19:30'), ('20:00'), ('20:30'), ('21:00');

-- down
-- Data loss: the capacities set by the team are deleted.
DROP TABLE slots;
