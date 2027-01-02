# 🥾 Český Pepík

Verze, historie a co zbývá: [`projekt.md`](projekt.md). Brand manuál: [`brand/manual.pdf`](brand/manual.pdf).

Denní hra o Česku. Pepík je každý den v jiné obci, hráč odpoví na pět otázek a dostane štítek na turistickou hůl.

| # | Odkud | Jak se odpovídá |
|---|---|---|
| 1 | ze světa | výběr A/B |
| 2 | z Česka | napsat (překlep a chybějící háčky nevadí) |
| 3 | z kraje | výběr ze čtyř |
| 4 | přímo z obce | posuvník, čím blíž, tím víc bodů |
| 5 | mapa | zapíchnout hůl tam, kde obec leží |

Za otázku je až 100 bodů. Štítek je bronzový, od 250 bodů stříbrný, od 400 zlatý. Cesta začíná 1. 1. 2027 o půlnoci, do té doby hra ukazuje jen odpočet. První kolo trvá do 2. 1. 6:00, každé další začíná v 6 ráno pražského času. Na každý den je jeden pokus.

Za dohranou cestu jsou **groše** (10 + desetina bodů + 5 za každý další den v řadě, nejvýš 30). V obchodě se za ně kupuje výbava pro Pepíka, část věcí jen v některých měsících. Pravidla grošů vysvětluje hra v krámě, v nápovědě i u výsledku. Profil ukazuje mapu a seznam navštívených obcí. S **účtem** je hráč v žebříčku a hraje za svůj kraj; bez účtu hraje jako host a při registraci si postup vezme s sebou.

## Spuštění

```sh
npm install
npm run dev      # http://localhost:5173, dole na úvodu jde zkusit jiný den i roční období
npm test         # pravidla, obsah a API
npm run build    # výsledek v dist/
```

## Kde co je

- `shared/obce/` – **obsah**: obce a otázky, jeden soubor na kraj, v pořadí cesty. `shared/places.ts` z nich skládá cestu: každý den jiný kraj.
- `trasa/` – **deník cesty**: `obce.csv` má všechny obce v pořadí, `PREHLED.md` ukazuje, kde Pepík v každém kraji je a co je na řadě. Po přidání obce spusť `npm run trasa` a `npm run grafika -- obce`.
- `shared/scoring.ts`, `shared/calendar.ts` – bodování a kalendář, společné pro prohlížeč i server. `START_DATE` je první den cesty.
- `shared/shop.ts` – zboží, ceny a měsíce prodeje. Vzhled věcí je v `src/scene/pepik.ts`.
- `shared/players.ts` – groše, série, žebříček, pravidla přezdívek. `shared/secret.ts` – otisky hesel.
- `src/lib/tune.ts` – hudba, vlastní skladba počítaná přímo v prohlížeči (žádný zvukový soubor).
- `shared/route.ts` – kterým směrem Pepík dnes jde a jak jeho cesta vypadá. Počítá se z polohy včerejší a dnešní obce.
- `src/scene/` – 3D svět (Three.js): Pepík, cedule, dominanty obcí, štítky, hůl.
- `src/lib/backend.ts` – rozhraní `Backend`. Nasazená hra používá `ApiBackend` (server), `npm run dev` a ukázka `LocalBackend` (localStorage).
- `worker/`, `migrations/` – Cloudflare Worker a databáze D1. `worker/pages.ts` skládá stránky obcí `/obec-…`, přehled `/obce`, `sitemap.xml` a titulky obrazovek z menu (`shared/pages.ts`). Šablona a vzhled jsou v `obec/`, obrázky v `public/obce/`. Obec, kam Pepík ještě nedošel, server nevydá.

Po posledním místě itineráře začne cesta znovu od začátku. Kam až je připravená, ukazuje `trasa/PREHLED.md`, pravidla cesty jsou v `projekt.md`. `npm test` hlídá, že obec leží ve svém kraji, obce se neopakují, každý den je jiný kraj, v kraji se nic nepřeskočí, deník sedí s obsahem, otázky mají platné řešení a odpověď na posuvníku není uprostřed.

V režimu localStorage jsou odpovědi součástí stažené hry, takže se dají vyčíst. V režimu API je server posílá až po odpovědi a body počítá sám.

## Nasazení na Cloudflare

Hra běží na https://ceskypepik.cz (zkušební adresa https://cesky-pepik.j-dohnos-3c4.workers.dev vede na totéž), účet a databáze jsou nastavené ve `wrangler.jsonc`.

**Nová verze se nasadí sama**, jakmile se změna dostane do větve `main` (Cloudflare → Workers & Pages → cesky-pepik → Settings → Builds). Sestavuje se příkazem `npm run build -- --mode api` a nasazuje `npx wrangler deploy`. Obce a otázky jsou součástí kódu, nasadí se s ním. V databázi jsou jen hráči a jejich odpovědi (tabulky `questions` a `itinerary` už se nepoužívají), `npm run db:remote` je potřeba jen po nové migraci.

Vyhledávačům jde změnu ohlásit otevřením adresy `https://search.seznam.cz/indexnow?url=https://ceskypepik.cz/&key=8d89955b40d9af10115249a87c5bf67d` (Seznam) nebo stejné adresy na `https://www.bing.com/indexnow` (Bing). Klíč je v souboru `public/8d89955b40d9af10115249a87c5bf67d.txt`, není tajný.

Ručně z počítače:

```sh
npx wrangler whoami                  # musí to být účet, pod kterým hra běží
npm run db:remote                    # tabulky, jen po nové migraci
npm run deploy:api                   # hra, která ukládá na server
```

Lokálně: `npm run db:local` a `npm run worker:dev`. `npm run deploy` nepoužívej, nasadil by hru bez serveru.

### Účty

- **Hraje se jen s účtem.** „Vyrazit s Pepíkem“ pošle hráče bez účtu na registraci a pak rovnou do hry, server odpovědi bez přihlášení odmítne (403). Kdo hrál dřív jako host, tomu se postup při registraci převede.
- Účet je přezdívka, heslo a kraj. E-mail se neukládá. Zapomenuté heslo se obnoví **záchranným kódem**: hráč ho dostane při registraci, nový si vytvoří v profilu. Kód platí jednou, obnova odhlásí ostatní zařízení a dá další. Na serveru je jen jeho otisk (tabulka `recovery`, založí si ji i Worker sám).
- Heslo se ukládá jen jako PBKDF2-SHA256 (100 000 kol, vlastní sůl), přihlášení jako otisk klíče s platností rok.
- Pokusy o přihlášení, obnovu i registrace jsou omezené (tabulka `attempts`). Hráč může účet se vším smazat v profilu.
- V režimu localStorage platí účet jen v daném prohlížeči a slouží na vyzkoušení. Účty ani výsledky se na server nepřenášejí.
- Ukázkoví hráči (`src/lib/samples.ts`) jsou jen ve vývojové a předváděcí verzi, v `npm run build` ne.

## Zdroje

Hranice krajů a souřadnice obcí © přispěvatelé [OpenStreetMap](https://www.openstreetmap.org/copyright), licence ODbL. Písma Signika, Sansita a Sansita Swashed, licence OFL.

## Video na Instagram

```
npm run video                    # dnešní obec
npm run video -- zitra           # zítřejší obec
npm run video -- krasna          # konkrétní obec (id nebo název)
npm run video -- start           # upoutávka na celou cestu
npm run video -- story           # story na představení hry s místem na odkaz
npm run video -- novyrok         # novoroční reels z první obce
npm run video -- napad           # výzva do komentářů: co si má Pepík vzít na cestu (story k ní: npm run grafika -- napad)
npm run video -- sdileni --den 2 # reels o sdílení výsledku, s obcí 2. dne cesty (bez --den s dnešní)
npm run video -- krasna --snimek 0.85    # jen přehled scén v jednom obrázku
```

Výsledek je ve `video/hotovo/`: MP4 1080 × 1920 pro Reels a TXT s popiskem. Trvá to asi dvě minuty, poprvé se navíc stáhne hlas (129 MB) do `video/.cache/`. Další volby: `--hlas 0–9` (0–4 ženské, 5–9 mužské, výchozí 5), `--tempo 1.02`, `--pokusy 4` (kolikrát se každá věta namluví, vybere se nejživější) a `--zvuk 1` (jen MP3 na poslech, hotové za půl minuty).

- `video/scenar.ts` – co Pepík říká a text pod příspěvek. Skládá se z `shared/obce/`, nová obec tak má video bez další práce.
- `video/studio.ts` – svět, mluvení a snímkování pro oba filmy. `video/film.ts` a `film.css` – denní video, `video/start.ts` a `start.css` – upoutávka. Mapu cesty kreslí `brand/cesta.ts`. `video/mluv.ts` – namluvení vět, `video/hlas.ts` – výběr nejlepšího pokusu a úprava zvuku. `video/vyrob.ts` – celá výroba, natáčení a střih.
- Potřebuje `ffmpeg` a Playwright s Chromiem (v projektu nebo globálně). Hlas je Supertonic 3 (váhy OpenRAIL-M) přes sherpa-onnx, běží místně a nic neposílá ven.

## Grafika a značka

```
npm run grafika                  # loga, ikony, bannery, příspěvky a manuál
npm run grafika -- krasna        # denní sada pro obec do brand/hotovo/ (také: dnes, zitra)
npm run grafika -- obce          # obrázky pro stránky obcí, které ještě chybí
npm run grafika -- start         # dva příspěvky ke startu profilu
npm run grafika -- manual        # jen manuál
```

- `brand/logo/` – loga a značky v SVG (nápis je převedený na křivky) a PNG. Odtud si logo berou hra, stránky, grafika i videa, ikony a profilovka vznikají ze `znacka.svg`, favicona ze `znacka-mala.svg`. `brand/site/` – hotová stálá sada.
- `brand/formaty.ts` – seznam obrázků a rozměrů, `brand/grafika.ts` a `grafika.css` – jak vypadají. `brand/manual.html` – zdroj manuálu.
- Výroba hlásí `!!`, když se něco překrývá nebo přetéká.

## Vyhledávače

Metadata jsou v `index.html` a `o-hre/index.html`, u obrazovek z menu v `shared/pages.ts`, zbytek v `public/` (`robots.txt`, `_headers`). Nová stránka patří i do `sitemap` ve `worker/pages.ts` a do `vite.config.ts`. Adresa, kterou skládá server, musí být i v `run_worker_first` ve `wrangler.jsonc`. Všechno hlídají `tests/web.test.ts` a `tests/pages.test.ts`. Kdyby se měnila doména, přepiš `ceskypepik.cz` v těchto souborech ve `video/scenar.ts` a v `src/lib/share.ts`.
