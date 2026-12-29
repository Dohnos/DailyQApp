# Český Pepík

Denní hra o českých obcích. Popis projektu je v `README.md`. S autorem se mluví česky a stručně.

- Když autor napíše „video“ a název obce (nebo „dnešní“, „zítřejší“), spusť `npm run video -- <obec>` a pošli mu MP4 i text popisku z `video/hotovo/`. Dopiš, která odpověď je správně.
- Obsah obcí je v `shared/places.ts`, pravidla obsahu hlídá `npm test`.
- Před uložením: `npm run typecheck && npm test`.
