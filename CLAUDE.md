# Český Pepík

Denní hra o českých obcích. Popis projektu je v `README.md`. S autorem se mluví česky a stručně.

- Když autor napíše „video“ a název obce (nebo „dnešní“, „zítřejší“), spusť `npm run video -- <obec>` a pošli mu MP4 i text popisku z `video/hotovo/`. Dopiš, která odpověď je správně.
- Když napíše „připrav den“ (nebo „připrav zítřek“, „připrav <obec>“), spusť po sobě `npm run grafika -- <obec>` a `npm run video -- <obec>` a pošli jen reels, ranní story a popisek. Dopiš text ankety a správnou odpověď. Příspěvek a večerní story pošli, jen když si o ně řekne.
- Když chce „grafiku“ nebo „příspěvek“ k obci, spusť `npm run grafika -- <obec>` a pošli obrázky z `brand/hotovo/<obec>/`.
- Logo je jen v `brand/logo/`: Pepík v čepici s bambulí a knírem, na žluté `#f4b90a`. Nová videa a grafika používají vždy tohle, staré červené psané logo už nikdy. Starší hotová videa se nepředělávají.
- Vzhled a tón se řídí `brand/manual.pdf`. Verze a historie jsou v `projekt.md`: každá vydaná změna tam patří a číslo se musí shodovat s `package.json`.
- Obsah obcí je v `shared/places.ts`, pravidla obsahu hlídá `npm test`.
- Před uložením: `npm run typecheck && npm test`.
