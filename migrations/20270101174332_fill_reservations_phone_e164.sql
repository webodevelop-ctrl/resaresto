-- up
-- The same rule as toE164() in lib/phone.ts.
-- "phone" is only read. A number that is neither French with 10 digits nor
-- international stays null: nothing is guessed.
UPDATE reservations r
SET phone_e164 = c.e164
FROM (
  SELECT id,
    CASE
      WHEN n ~ '^0[1-9][0-9]{8}$' THEN '+33' || substr(n, 2)
      WHEN n ~ '^\+33' THEN
        '+33' || substring(n FROM '^\+330?([1-9][0-9]{8})$')
      ELSE substring(n FROM '^\+[1-9][0-9]{7,14}$')
    END AS e164
  FROM (
    SELECT id,
      -- "00" is "+", and the "(0)" of "+33 (0)6" is not dialled.
      regexp_replace(
        regexp_replace(
          regexp_replace(phone, '[ .-]', '', 'g'),
          '^00', '+'),
        '^(\+[0-9]+)\(0\)|[()]', '\1', 'g') AS n
    FROM reservations
    WHERE phone_e164 IS NULL
  ) cleaned
) c
WHERE r.id = c.id AND c.e164 IS NOT NULL;

-- down
-- No data loss: "phone" still holds every number as it was typed.
UPDATE reservations SET phone_e164 = NULL WHERE phone_e164 IS NOT NULL;
