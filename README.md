# 🥾 Český Pepík

Denní hra o Česku. Pepík je každý den v jiné obci, hráč odpoví na pět otázek a dostane štítek na turistickou hůl.

| # | Odkud | Jak se odpovídá |
|---|---|---|
| 1 | ze světa | výběr A/B |
| 2 | z Česka | napsat (překlep a chybějící háčky nevadí) |
| 3 | z kraje | výběr ze čtyř |
| 4 | přímo z obce | posuvník, čím blíž, tím víc bodů |
| 5 | mapa | zapíchnout hůl tam, kde obec leží |

Za otázku je až 100 bodů. Štítek je bronzový, od 250 bodů stříbrný, od 400 zlatý. Nové kolo začíná v 6 ráno pražského času, na každý den je jeden pokus.

## Spuštění

```sh
npm install
npm run dev      # http://localhost:5173, dole na úvodu jde zkusit jiný den i roční období
npm test         # pravidla, obsah a API
npm run build    # výsledek v dist/
```

## Kde co je

- `shared/places.ts` – **obsah**: itinerář a otázky. Nový den = nový záznam na konci pole.
- `shared/scoring.ts`, `shared/calendar.ts` – bodování a kalendář, společné pro prohlížeč i server. `START_DATE` je první den cesty.
- `src/scene/` – 3D svět (Three.js): Pepík, cedule, dominanty obcí, štítky, hůl.
- `src/lib/backend.ts` – rozhraní `Backend`. Teď se používá `LocalBackend` (localStorage), připravený je `ApiBackend`.
- `worker/`, `migrations/` – Cloudflare Worker a databáze D1.

Po posledním místě itineráře začne cesta znovu od začátku. Teď je v něm **14 míst, jedno z každého kraje**. `npm test` hlídá, že obec leží ve svém kraji, otázky mají platné řešení a odpověď na posuvníku není uprostřed.

V režimu localStorage jsou odpovědi součástí stažené hry, takže se dají vyčíst. V režimu API je server posílá až po odpovědi a body počítá sám.

## Přechod na Cloudflare

Bez databáze stačí `npx wrangler login` a `npm run deploy`. S databází:

```sh
npx wrangler d1 create cesky-pepik   # vypsané database_id vlož do wrangler.jsonc
npm run db:remote                    # tabulky a obsah
npm run deploy:api                   # hra, která ukládá na server
```

Lokálně: `npm run db:local` a `npm run worker:dev`. Po změně obsahu spusť znovu `npm run db:remote`.

Hráč je na serveru jen otisk náhodného klíče z prohlížeče, bez jména a e-mailu. Výsledky uložené v localStorage se na server nepřenášejí.

## Zdroje

Hranice krajů a souřadnice obcí © přispěvatelé [OpenStreetMap](https://www.openstreetmap.org/copyright), licence ODbL. Písmo Signika, licence OFL.
