# Överlämning – Pixelskolan: Matte & läxor (2026-12-18)

## Läget nu
- **Apprapporten 17 dec är genomförd:** 28 förslag byggda. p6 (Apple Ads) görs inte: Apple Ads föreslås aldrig (regel 18 dec).
  - Rapporten: https://kingensdator.taildec823.ts.net/rapport/pixelskolan/
- **Självuppdatering (OTA) 1.6.0 är ute** («Årskurs 1 och syskon», tagg v1.6.0, paketet på GitHub-releasen). Tidigare samma dag: 1.5.8 och 1.5.9.
- **App Store:**
  - **1.4 (bygge 6) är godkänd och ute (READY_FOR_SALE, kollat 18 dec).** Den har nya bilder, förhandsfilm och texter.
  - TestFlight: bygge 6 är IN_BETA_TESTING och Carl är INSTALLED.
  - Appen finns bara i Sverige och Finland.
- **In-App Event «Jullovskalendern»** (6848756494, länk `pixelskolan://julkalendern`, 20 dec–6 jan) är PUBLISHED.
- **Äldre händelse:** «Årskurs 4 öppnar» (6847172389) är APPROVED och går till 16 jan.

## Klart i den här sessionen
- **UX:** u1–u6 och m1–m3.
- **Animationer:** a1–a6.
- **Utbyggnad:**
  - s1 Veckans rapport, s2 Veckans läxa, s3 Fröken minns, s4 Veckans ord, s5 Jullovskalendern och s6 Nivåtest.
  - s7 Syskon: `elever.js`, upp till 4 elever. Bytet görs vid start, och elever.js importeras före iso.js.
  - s8 Årskurs 1: `uppgifter1.js`, 51 nivåer, fliken Skutt.
- **Försäljning:**
  - p1: nya App Store-bilder med rubriker.
  - p2: bara Sverige och Finland.
  - p3: djuplänken till julkalendern och julhändelsen.
  - p4: Betygsätt och tipsa.
  - p5: förhandsfilm.
- **Rättat i alla årskurser:**
  - «Ställ klockan på klockan sex» heter nu «på sex».
  - Svarsrutan i Skriv ordet på låg tavla.

## Väntar på
- **Inget.** Inget ligger hos Apple, i byggkön eller på grafikkortet. Ingen vakt eller loop körs.

## Nästa steg
- Inget planerat.
- **Nästa appversion:** ändra App Store-texterna från «åk 2, 3 och 4» till «åk 1–4» och nämn syskonen (app/appstore.md, beskrivning och What's New).

## Öppna frågor
- Inga.

## Bevis
- **BESLUT.md:** alla val med datum, inklusive s1–s8, p1–p5, 1.6.0 och namnvalet (behålls, Pixelskolan står inte i NAMNVAL.md).
- **Prov:** BASE är `http://127.0.0.1:8824/`, och skripten lägger själva till index.html.
  - `node tools/syskon-prov.cjs`: 17 ✓, ALLT OK.
  - `node tools/ak1-prov.mjs`: 51 nivåer, 20 400 uppgifter, 0 fel.
  - `node tools/utbyggnad-prov.cjs`: 40 ✓, ALLT OK.
  - `node tools/betyg-prov.cjs`: ALLT GRÖNT.
- **Commits:**
  - 422c4ec … b2d3876 (s1–s6, p4) och 1716106 (v1.5.8).
  - f11d186 (1.4 inskickad).
  - f8388fb och 65a8ce5 (s7, s8), 7f6ea5c (v1.6.0) och f43f492.
  - Allt är pushat till 8bitcat/pixelskolan.

## Så görs det
- **Bygge:** `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg …` ger `bygg:<nr>`. Kör sedan `jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/pixelskolan/ios-linux/bygg.sh ps <version>`.
- **Efter VALID:**
  - `node D:/GamesProjects/mobilfabriken/app/tools/asc-testflight.mjs --bundle io.eightbitcat.pixelskolan`
  - `asc-app.mjs bygge`, sedan `koll` och sist `skicka`. Kör `skicka` bara en gång.
- **Push och OTA:** `T=$(gh auth token --user 8bitcat)`, credential.helper-tricket och `node tools/release.mjs <ver> "<rubrik>"` med `GH_TOKEN=$T`.
- **ASC-nyckeln delas av alla sessioner.** Ett anrop i taget, och vänta 60 s vid 429.
