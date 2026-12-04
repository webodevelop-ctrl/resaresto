-- up
-- Staff accounts. The application stores emails trimmed and lowercased, so the
-- unique constraint is a plain one on the stored value.
CREATE TABLE users (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL CONSTRAINT users_email_key UNIQUE,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- down
-- Destructive: dropping the table deletes every staff account.
DROP TABLE users;
