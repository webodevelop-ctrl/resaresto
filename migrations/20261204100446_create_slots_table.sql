-- up
-- Weekly template: one row per weekday and time, shared by every week.
-- `weekday` follows ISO 8601 (1 is Monday). A capacity of 0 closes the slot.
CREATE TABLE slots (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  weekday smallint NOT NULL
    CONSTRAINT slots_weekday_check CHECK (weekday BETWEEN 1 AND 7),
  time time NOT NULL,
  capacity integer NOT NULL DEFAULT 10
    CONSTRAINT slots_capacity_check CHECK (capacity BETWEEN 0 AND 1000),
  CONSTRAINT slots_weekday_time_key UNIQUE (weekday, time)
);

-- The 40 slots: Tuesday (2) to Saturday (6), 8 times a day, 10 covers each.
INSERT INTO slots (weekday, time)
SELECT d.weekday, t.time
FROM generate_series(2, 6) AS d(weekday)
CROSS JOIN unnest(ARRAY[
  '12:00', '12:30', '13:00', '13:30',
  '19:30', '20:00', '20:30', '21:00'
]::time[]) AS t(time)
ORDER BY d.weekday, t.time;

-- down
-- Destructive: dropping the table loses every capacity set by the staff.
DROP TABLE slots;
