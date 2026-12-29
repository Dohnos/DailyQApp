-- Místa na Pepíkově cestě
CREATE TABLE places (
  id        TEXT PRIMARY KEY,
  name      TEXT NOT NULL,
  place_where TEXT NOT NULL,
  region    TEXT NOT NULL,
  lat       REAL NOT NULL,
  lon       REAL NOT NULL,
  landmark  TEXT NOT NULL,
  hello     TEXT NOT NULL,
  advice    TEXT NOT NULL
);

-- Čtyři otázky ke každému místu (pátá, mapa, se skládá ze souřadnic)
CREATE TABLE questions (
  place_id  TEXT NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  position  INTEGER NOT NULL CHECK (position BETWEEN 0 AND 3),
  body      TEXT NOT NULL CHECK (json_valid(body)),
  PRIMARY KEY (place_id, position)
);

-- Pořadí cesty. Den si místo vybere podle pořadí, po konci začíná znovu.
CREATE TABLE itinerary (
  stop      INTEGER PRIMARY KEY,
  place_id  TEXT NOT NULL REFERENCES places(id)
);

-- Hráč je jen otisk náhodného klíče z prohlížeče, žádné osobní údaje
CREATE TABLE players (
  id         TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Primární klíč zaručuje jediný pokus na otázku
CREATE TABLE answers (
  player_id  TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  date       TEXT NOT NULL,
  position   INTEGER NOT NULL CHECK (position BETWEEN 0 AND 4),
  place_id   TEXT NOT NULL REFERENCES places(id),
  record     TEXT NOT NULL CHECK (json_valid(record)),
  points     INTEGER NOT NULL CHECK (points BETWEEN 0 AND 100),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (player_id, date, position)
) WITHOUT ROWID;

-- Dohrané dny, zdroj pro průměry a pozdější žebříčky
CREATE TABLE results (
  player_id   TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  date        TEXT NOT NULL,
  place_id    TEXT NOT NULL REFERENCES places(id),
  total       INTEGER NOT NULL CHECK (total BETWEEN 0 AND 500),
  points      TEXT NOT NULL CHECK (json_valid(points)),
  km          INTEGER NOT NULL,
  finished_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (player_id, date)
) WITHOUT ROWID;
CREATE INDEX results_by_date ON results (date, total);
