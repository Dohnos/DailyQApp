-- Záchranný kód k zapomenutému heslu. Ukládá se jen otisk, každý hráč má nejvýš jeden platný.
-- Worker si tabulku v případě potřeby založí i sám, nasazení tak na migraci nečeká.
CREATE TABLE IF NOT EXISTS recovery (
  player_id  TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  code_hash  TEXT NOT NULL
) WITHOUT ROWID;
