-- Účty: přezdívka a heslo, žádný e-mail. Bez přezdívky je hráč host.
ALTER TABLE players ADD COLUMN nick TEXT;
ALTER TABLE players ADD COLUMN nick_key TEXT;
ALTER TABLE players ADD COLUMN home TEXT;
ALTER TABLE players ADD COLUMN salt TEXT;
ALTER TABLE players ADD COLUMN pass_hash TEXT;
ALTER TABLE players ADD COLUMN gear TEXT NOT NULL DEFAULT '{}';
CREATE UNIQUE INDEX players_nick ON players (nick_key) WHERE nick_key IS NOT NULL;

-- Přihlášená zařízení. Ukládá se jen otisk klíče.
CREATE TABLE sessions (
  id         TEXT PRIMARY KEY,
  player_id  TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
) WITHOUT ROWID;
CREATE INDEX sessions_player ON sessions (player_id);

-- Nákupy v obchodě. Zůstatek = výdělek z results minus součet cen.
CREATE TABLE purchases (
  player_id  TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  item       TEXT NOT NULL,
  price      INTEGER NOT NULL CHECK (price >= 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (player_id, item)
) WITHOUT ROWID;

-- Brzda proti hádání hesel a hromadným registracím, staré řádky se samy mažou
CREATE TABLE attempts (
  key        TEXT NOT NULL,
  at         INTEGER NOT NULL
);
CREATE INDEX attempts_key ON attempts (key, at);
