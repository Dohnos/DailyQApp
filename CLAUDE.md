# Český Pepík

Denní hra o českých obcích. Popis projektu je v `README.md`. S autorem se mluví česky a stručně.

- Když autor napíše „video“ a název obce (nebo „dnešní“, „zítřejší“), spusť `npm run video -- <obec>` a pošli mu MP4 i text popisku z `video/hotovo/`. Dopiš, která odpověď je správně.
- Když napíše „připrav den“ (nebo „připrav zítřek“, „připrav <obec>“), spusť po sobě `npm run grafika -- <obec>` a `npm run video -- <obec>` a pošli jen reels, ranní story a popisek. Dopiš text ankety a správnou odpověď. Příspěvek a večerní story pošli, jen když si o ně řekne.
- Reels o sdílení výsledku: `npm run video -- sdileni --den <číslo dne cesty>`, aby v něm byla obec dne, kdy vyjde. Body se mění samy.
- **Nápad od fanoušků** (jednou za čas): ve `video/scenar.ts` nastav `VOTE_END` (poslední den hlasování), pak `npm run video -- napad` a `npm run grafika -- napad`. Vítěz se nakreslí do `src/scene/pepik.ts` a přidá do `shared/shop.ts` s `gift: '<datum dne>'`: ten den ho má Pepík na sobě u všech zdarma, od dalšího dne se prodává. Na main musí být před 6:00.
- Když chce „grafiku“ nebo „příspěvek“ k obci, spusť `npm run grafika -- <obec>` a pošli obrázky z `brand/hotovo/<obec>/`.
- Logo je jen v `brand/logo/`: Pepík v čepici s bambulí a knírem, na žluté `#f4b90a`. Nová videa a grafika používají vždy tohle, staré červené psané logo už nikdy. Starší hotová videa se nepředělávají.
- Vzhled a tón se řídí `brand/manual.pdf`. Verze a historie jsou v `projekt.md`: každá vydaná změna tam patří a číslo se musí shodovat s `package.json`.
- Obsah obcí je v `shared/obce/<kraj>.ts`, pravidla obsahu hlídá `npm test`.
- **Cesta:** každý den jiný kraj ve stálém pořadí, v kraji se pokračuje další obcí podle `trasa/obce.csv`. Praha je jen jednou. Nic se nepřeskakuje ani neopakuje.
- **Než přidáš obec**, podívej se do `trasa/PREHLED.md`, která je v kraji na řadě. Přidej ji na konec souboru kraje (nová dominanta patří do `src/scene/dominanty.ts`) a spusť `npm run trasa` a `npm run grafika -- obce` (obrázky na stránku `/obec-…`, ta pak vznikne sama).
- **Zdroje k obcím v tomhle pořadí:** nejdřív vlastní stránky obce, pak Wikipedie, nakonec Google. Číslo nebo rok, který nejde ověřit, do otázky nepatří.
- Před uložením: `npm run typecheck && npm test`.
