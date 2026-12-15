# Pixelskolan i App Store (sv, enda språket)

Källan för texterna i App Store Connect. `node app/tools/asc-app.mjs info|version|granskning` läser kodblocken under
de fetstilta rubrikerna. Gränser: namn och undertitel 30 tecken, sökord 100, promo 170, beskrivning 4000.
Sökorden får inte upprepa ord ur namnet eller undertiteln (Apple räknar dem ändå), singular, kommatecken utan mellanslag.

Steg 2 (2026-12-07): målgruppen är föräldrar till barn i åk 2–3. Från 1.3 (2026-12-14) åk 2–4. Namnet och undertiteln bär sökorden matte, läxor,
gångertabell, klockan och åk; sökorden tar resten av det föräldrar söker.

**Name**
```
Pixelskolan: Matte & läxor
```

**Subtitle**
```
Gångertabell & klockan åk 2–4
```

**Keywords**
```
multiplikation,plus,minus,stavning,läsa,läsförståelse,lågstadiet,räkna,läxhjälp,årskurs,engelska
```

**Promotional Text**
```
Nytt: Årskurs 4 med 59 nivåer, klassens husdjur, klistermärken och dagliga uppdrag. Gångertabellen, klockan och läsförståelse som i läxan – utan reklam och konton.
```

**Description**
```
Pixelskolan är läxträning för årskurs 2, 3 och 4 i ett pixelspel. Barnet sätter sig i bänken, tavlan visar nästa uppgift i stor krita – och svaret skriver barnet själv på tavlan.

ÅRSKURS 2, 3 OCH 4
Välj årskurs i början. Uppgifterna följer läroplanen, med 200 nivåer i sex ämnen: matte, gångertabeller, klockan, svenska, engelska och NO/SO. I årskurs 4 väntar decimaltal, bråk, procent, area, ekvationer, division, tempus, ordspråk, Norden och planeterna.

SKRIV SVARET PÅ TAVLAN
Siffror, klockslag och ord skrivs med knapparna i spelet och hamnar på tavlan. Uppställningar räknas från entalen med minnessiffror, precis som på papper. Ett fel svar ger en ledtråd, och rätt svar ger stjärnor.

GÅNGERTABELLERNA SOM I LÄXAN
Upprepad addition med guldmynt, krabbans luckor, huvudräkning på tid och kapten Rödskäggs hemliga meddelande.

KLOCKAN OCH LÄSFÖRSTÅELSE
Ställ klockan själv, läs av två klockor och en busstidtabell, och läs längre texter i flera stycken – berättelser, faktatexter, recept och brev – med frågor efteråt.

STJÄRNOR BLIR PENGAR
Fem uppgifter, sedan rast. Stjärnorna blir pengar att handla för i Galleria Stjärnan: kläder, skor, leksaker, möbler, smycken du designar själv och cheerleadingdräkter, på tre våningar med rulltrappor, hiss och utsikt över staden.

RYGGSÄCKEN
Dagliga uppdrag, ett klistermärkesalbum med 24 märken, sex husdjur som flyttar in i klassrummet när stjärnorna räcker, kritor i nya färger till tavlan och tolv prestationer – med topplista i Game Center.

DIN EGEN FIGUR OCH KLASS
Gör din figur och döp fröken och klasskompisarna – de dyker upp i berättelserna på tavlan. Möblerna du köper ställer du ut i ditt eget rum.

FÖR FÖRÄLDRAR
Ingen reklam, inga konton och ingen chatt. Allt lärande är gratis. Frivilliga extrapaket (spelpengar och saker att pynta med) finns bara på föräldrasidan, bakom en spärr som bara vuxna klarar – inget i spelet ber barnet att köpa. Påminnelser att träna slår du på eller av där. Allt sparas på enheten, och appen fungerar utan internet.
```

**What's New**
```
• Händelsen «Årskurs 4 öppnar» i App Store öppnar nu appen direkt och visar allt nytt i årskurs 4.
• Årskurs 4 – 59 nivåer: decimaltal, bråk, procent, area, ekvationer, tabellerna 6–12, tempus, ordspråk, Norden och planeterna.
• Ryggsäcken med dagliga uppdrag, klistermärken, kritor och klassens husdjur.
```

**Support URL**
```
https://8bitcat.github.io/pixelskolan/support.html
```

**Marketing URL**
```
https://8bitcat.github.io/pixelskolan/
```

**Notes**
```
Hello, and thank you for reviewing Pixelskolan.

Pixelskolan ("the pixel school") is a free school game in Swedish for children in grades 2 to 4 (ages 8–10). The player chooses grade 2, 3 or 4, creates a character, sits down at a desk and solves tasks on the blackboard: maths, multiplication tables, telling the time, Swedish, English, and science and social studies, following the Swedish national curriculum (Lgr22). Answers are typed with buttons inside the app. Five tasks give a break, and the stars earned become in-game money for a pixel-art shopping mall with clothes, toys and furniture for the player's room.

HOW TO USE IT
No login or setup. Tap "Årskurs 4" (grade 4), create a character and tap "Spara" (save), then "Börja skolan" (start school). A short guide ("Guiden", 6 steps) appears; tap "Hoppa över" (skip) or "Nästa" (next). Tap the free desk marked "LEDIG" to start a lesson. Type the answer with the buttons and tap the green "Klar" (done). After five tasks, tap "Gå till gallerian" to visit the mall.

NEW IN 1.3.1
- The In-App Event "Årskurs 4 öppnar" now deep-links into the app (URL scheme pixelskolan://arskurs4). Opening the link shows the "Nytt i Pixelskolan" window about grade 4 (for players who already have a character; a new player first picks a grade, where grade 4 is marked NYTT).

NEW IN 1.3
- Grade 4 (59 new levels), a backpack ("Ryggsäcken" button) with daily missions, a sticker album, classroom pets unlocked by stars, chalk colours and 12 achievements.
- Game Center: a leaderboard (most stars) and 12 achievements. Sign-in is the standard Game Center prompt; the game never waits for it.
- Local notifications: after the second lesson the break window asks "Vill du att Pixelskolan påminner dig om att träna?" (Ja tack / Nej tack). If yes, at most one local reminder a day at 16:00, two days and five days after the last play. They can be turned off on the parents page. No push server.
- In-app purchases, ONLY for parents: tap "?" outside a lesson → "För föräldrar" → "Extrapaket". A parental gate asks for the product of two two-digit numbers (e.g. 14 · 17); type it and tap "Fortsätt". Four products: Startpaketet, Fyrans paket, Allt-paketet (non-consumable) and Pengapåse (consumable). They give in-game money and cosmetics (a cat pet, chalk colours); all learning content is free and nothing in the game asks the child to buy. "Återställ köp" (Restore Purchases) is in the same window.
- The page for parents (since 1.2) has a button "Fler spel" that lists our other apps rated 4+ (App Store links). Since 15 Dec 2026 that list is behind the same parental gate as the purchases (product of two two-digit numbers); it is never shown during a lesson. The app has no share function. The app may ask for a rating with Apple's standard review prompt after a finished lesson, after a few weeks of use.

DATA AND SERVICES
The app has no accounts, no login, no chat and no content shared between users, no advertising and no analytics. In-app purchases only behind the parental gate described above. All progress is stored on the device only, and the app works offline. The game content can update itself from our own GitHub Pages site (8bitcat.github.io/pixelskolan). "Läs upp" (read aloud) uses the device's built-in text-to-speech voice. No personal data is collected (privacy policy: https://8bitcat.github.io/pixelskolan/integritet.html).

THIRD-PARTY MATERIAL
The graphics are our own, except furniture sprites from a purchased commercial asset pack (EmanuelleDev). Music and sound effects are CC0 (public domain), and the fonts are under the SIL Open Font License.

REGIONAL DIFFERENCES
None. All text in the app is in Swedish.
```
