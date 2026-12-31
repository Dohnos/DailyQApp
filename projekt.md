# Český Pepík: karta projektu

| | |
|---|---|
| **Aktuální verze** | 0.5.3 |
| **Stav** | běží na vlastní doméně |
| **Adresa** | https://ceskypepik.cz, zkušební https://cesky-pepik.j-dohnos-3c4.workers.dev |
| **Co to je** | denní kvíz: Pepík je každý den v jiné české obci, pět otázek a štítek na hůl |
| **Hlavní věta a výzva** | Každý den v jiné obci. Hraj s námi! |
| **První den cesty** | 1. 1. 2027 od půlnoci (`START_DATE` v `shared/calendar.ts`) |
| **Obsah** | 10 obcí Karlovarského kraje, 50 otázek. Pak cesta začne znovu, dokud nepřibudou další. |
| **Technika** | React, Three.js, Vite, TypeScript. Server Cloudflare Workers a databáze D1. |
| **Kde jsou data** | na serveru v databázi `cesky-pepik` (Cloudflare D1, EU), v prohlížeči jen klíč hráče a nastavení |

Jak projekt spustit a kde co je, popisuje `README.md`. Vzhled a hlas značky popisuje `brand/manual.pdf`.

## Plán cesty

Pepík projde **všechny obce v Česku**, jednu za druhou, každý den jednu. Obcí je 6 258, cesta potrvá zhruba 17 let.

- Začíná v nejzápadnější obci **Krásná** a končí v **Bukovci**, kde je nejvýchodnější bod republiky.
- Další obec je vždy nejbližší vhodná neprojitá. Žádná se nepřeskočí a žádná se neopakuje.
- Kraj opustí, až když má všechny jeho obce.
- Pořadí krajů: Karlovarský, Plzeňský, Jihočeský, Středočeský s Prahou, Ústecký, Liberecký, Královéhradecký, Pardubický, Vysočina, Jihomoravský, Zlínský, Olomoucký, Moravskoslezský.

| Den | Obec | Kraj |
|---|---|---|
| 1. 1. 2027 | Krásná | Karlovarský |
| 2. 1. 2027 | Hranice | Karlovarský |
| 3. 1. 2027 | Podhradí | Karlovarský |
| 4. 1. 2027 | Aš | Karlovarský |
| 5. 1. 2027 | Hazlov | Karlovarský |
| 6. 1. 2027 | Libá | Karlovarský |
| 7. 1. 2027 | Poustka | Karlovarský |
| 8. 1. 2027 | Vojtanov | Karlovarský |
| 9. 1. 2027 | Plesná | Karlovarský |
| 10. 1. 2027 | Skalná | Karlovarský |

## Jak se číslují verze

Používáme [sémantické verzování](https://semver.org/lang/cs/), tedy tři čísla `HLAVNÍ.VEDLEJŠÍ.OPRAVA`:

| Změna | Příklad | Kdy |
|---|---|---|
| oprava | 0.1.0 → 0.1.1 | oprava chyby nebo překlepu |
| vedlejší | 0.1.1 → 0.2.0 | nová funkce, nové obce |
| hlavní | 0.9.0 → 1.0.0 | veřejné spuštění, později zásadní změna |

Dokud začínáme nulou, hra ještě není veřejně spuštěná. **1.0.0 bude den, kdy poběží na ceskypepik.cz se společnými účty.**

### Vydání nové verze

1. Nahoru do historie níže připiš novou verzi, datum a co se změnilo. Uprav i „Aktuální verze“ v tabulce.
2. `npm version minor --no-git-tag-version` (nebo `patch`, `major`) změní číslo v `package.json`.
3. `npm run typecheck && npm test`. Test hlídá, že se číslo tady a v `package.json` shoduje.
4. Ulož do gitu, označ `git tag -a v0.2.0 -m "Verze 0.2.0"` a pošli i se značkou.

Hráč vidí číslo verze v nápovědě „Jak se hraje“.

## Historie

### 0.5.3 (1. 1. 2027)

- Karta s odpočtem je stejná v prohlížeči i v aplikaci na ploše

### 0.5.2 (31. 12. 2026)

- Na iPhonu při psaní už stránka neujede, políčko zůstane vidět nad klávesnicí, v registraci i u otázky
- Registrace je na telefonu hned nahoře, bez obrázku

### 0.5.1 (31. 12. 2026)

- Pepík je na úvodní obrazovce zase vidět, návod na plochu a popis hry se přesunuly do nápovědy a do profilu
- Při psaní přezdívky a hesla se spodní menu schová, aby nepřekrývalo formulář
- Registrace začíná výš, s menším obrázkem nahoře

### 0.5.0 (31. 12. 2026)

**Hra jako aplikace**
- Průvodce má na telefonu nový krok „Dej si mě na plochu“ s postupem pro iPhone a Android
- Na Androidu stačí jedno tlačítko, když ho prohlížeč nabídne
- V prohlížeči uvnitř Instagramu hra poradí, že je potřeba ji nejdřív otevřít v Safari nebo Chromu
- Stejný postup je na úvodní obrazovce, v nápovědě a v častých otázkách. Kdo už hru na ploše má, návod nevidí.

### 0.4.5 (31. 12. 2026)

- Favicona a ikona na plochu mají nové názvy souborů, aby prohlížeče přestaly ukazovat starou hlavu v klobouku

### 0.4.4 (31. 12. 2026)

- Při načítání hry už neproblikne text pro vyhledávače, je vidět jen logo na svém místě
- Nápisy se ukážou rovnou správným písmem, už nepřeskakují z náhradního

### 0.4.3 (31. 12. 2026)

- Hra se všude popisuje jako „kvíz o Česku i o světě“, ne jako zeměpisný, protože otázky jsou různé

### 0.4.2 (31. 12. 2026)

**Vzhled na telefonu**
- Spodní menu je plovoucí a zakulacené, s mezerou od krajů, vybraná záložka je žlutá
- Logo v hlavičce se na úzkém telefonu zmenší, aby se vešly i groše

### 0.4.1 (31. 12. 2026)

**Vyhledávače a sdílení**
- Náhled odkazu má nový titulek „Projdi s Pepíkem celé Česko. Denní kvíz zdarma“
- Na úvodní obrazovce je „Co je Český Pepík“, popis hry tak vidí hráči i vyhledávače
- Dvě nové časté otázky, nový titulek a popis pro výsledky hledání
- Klíč IndexNow, změny jde hned ohlásit Seznamu a Bingu

### 0.4.0 (31. 12. 2026)

**Značka**
- Nové logo: Pepík v čepici s bambulí a knírem, nápis jako vyřezaný z linolea
- Favicona, ikona aplikace a profilovka mají stejnou hlavu na stejné žluté
- Logo je nové ve hře, na stránkách, v grafice i ve všech dalších videích, manuál je upravený

**Sdílení**
- Sdílený výsledek obsahuje odkaz na hru
- V nápovědě je tlačítko „Poslat hru dál“

**Vyhledávače**
- Časté otázky jsou i ve strukturovaných datech, mapa webu má data změn
- Nový náhled odkazu, název aplikace na ploše je „Český Pepík“
- Zkušební adresa se ve vyhledávačích neukazuje

### 0.3.4 (31. 12. 2026)

**Propagace**
- Denní video: registrace, štítky, oblékání a žebříček jsou v živých kartách, Pepík u toho jde a převléká se
- Ranní story a konec denního videa mají novou ceduli „Hraj s námi!“

### 0.3.3 (31. 12. 2026)

**Propagace**
- Novoroční reels z první obce (`npm run video -- novyrok`)

### 0.3.2 (31. 12. 2026)

**Propagace**
- Story na představení hry s adresou a místem na nálepku s odkazem (`npm run video -- story`)

### 0.3.1 (31. 12. 2026)

**Propagace**
- Upoutávka na celou cestu pro Instagram (`npm run video -- start`)
- Dva příspěvky ke startu profilu s mapou cesty (`npm run grafika -- start`)

### 0.3.0 (31. 12. 2026)

**Hra**
- Cesta začíná 1. 1. 2027 o půlnoci pražského času. Do té doby je místo hry odpočet a server žádný den nevydá. První kolo trvá do 2. 1. 6:00.
- Nová trasa: Pepík projde všechny obce v Česku, začíná v Krásné. Prvních deset obcí Karlovarského kraje má nové otázky a vlastní 3D dominanty, 15 původních obcí skončilo.
- „Zítra jdeme dál“ místo „Zítra jedeme jinam“
- Dva dny po sobě se vždy liší sklonem cesty, i když jde Pepík podobným směrem

**Web a server**
- Hra běží na zkušební adrese Cloudflare se společnými účty a žebříčkem
- Stránka `/osobni-udaje/` s provozovatelem, kontaktem a tím, co hra ukládá

### 0.2.0 (30. 12. 2026)

**Hra**
- Pepík jde každé ráno jinudy: doleva nebo doprava podle toho, kde dnešní obec leží na mapě od té včerejší. Každý den se mění i zákruty, kopce a natočení pohledu.
- Na úvodu je věta „Dnes jdeme na severozápad“ se střelkou kompasu
- Nová obec Moravičany s jezerem a volavkou, 4. 1. 2027 hned po Lošticích. Obce od Prahy dál se posunuly o den.

**Propagace**
- Směr dne platí i ve videu a v grafice

### 0.1.0 (29. 12. 2026)

**Hra**
- Denní cesta s pěti otázkami, 3D svět, roční období a štítky na hůl
- Účty, profily, žebříček hráčů a krajů, krám za groše, hudba, úvodní průvodce
- Připravený server a databáze pro Cloudflare

**Značka a propagace**
- Brand manuál, loga, značka, favicona a ikony aplikace
- Grafika na sítě a reklamní bannery, denní sada obrázků pro každou obec
- Denní video s hlasem pro Instagram

**Vyhledávače**
- Titulky, popisy, náhled odkazu, strukturovaná data, `robots.txt` a mapa webu
- Stránka s pravidly a častými otázkami `/o-hre/` a vlastní stránka 404

## Co zbývá do 1.0.0

- [x] Nasadit hru na zkušební adresu a připojit databázi
- [x] Připojit doménu ceskypepik.cz
- [ ] Přesměrovat `www.ceskypepik.cz` na `ceskypepik.cz`
- [ ] Ověřit web v Google Search Console a v Seznam Webmasteru a poslat tam `sitemap.xml`
- [x] Doplnit provozovatele, kontakt a zásady ochrany osobních údajů, než se začnou ukládat účty na server
- [ ] Prověřit, že názvu „Český Pepík“ nebrání cizí ochranná známka a že vzhled pásových značek nevadí Klubu českých turistů
- [ ] Přidat další obce podle plánu cesty, ať se 11. 1. 2027 nezačne znovu od Krásné

## Nápady na později

- Obrázek s výsledkem ke sdílení
- Souboj krajů jednou týdně
