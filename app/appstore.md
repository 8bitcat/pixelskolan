# Pixelskolan i App Store (sv, enda språket)

Källan för texterna i App Store Connect. `node app/tools/asc-app.mjs info|version|granskning` läser kodblocken under
de fetstilta rubrikerna. Gränser: namn och undertitel 30 tecken, sökord 100, promo 170, beskrivning 4000.
Sökorden får inte upprepa ord ur namnet eller undertiteln (Apple räknar dem ändå), singular, kommatecken utan mellanslag.

Steg 2 (2026-12-07): målgruppen är föräldrar till barn i åk 2–3. Från 1.3 (2026-12-14) åk 2–4, från 1.5 (2026-12-19) åk 1–4. Namnet och undertiteln bär sökorden matte, läxor,
gångertabell, klockan och åk; sökorden tar resten av det föräldrar söker.

**Name**
```
Pixelskolan: Matte & läxor
```

**Subtitle**
```
Gångertabell & klockan åk 1–4
```

**Keywords**
```
multiplikation,plus,minus,stavning,läsa,läsförståelse,lågstadiet,räkna,läxhjälp,årskurs,engelska
```

**Promotional Text**
```
Nytt: årskurs 1, syskon med var sin figur och jullovskalendern. Veckans ord, veckans läxa och en rapport till föräldrarna. Utan reklam.
```

**Description**
```
Pixelskolan är läxträning för årskurs 1, 2, 3 och 4 i ett pixelspel. Barnet sätter sig i bänken, tavlan visar nästa uppgift i stor krita – och svaret skriver barnet själv på tavlan.

ÅRSKURS 1, 2, 3 OCH 4
Välj årskurs i början. Uppgifterna följer läroplanen, med 251 nivåer i sex ämnen: matte, gångertabeller, klockan, svenska, engelska och NO/SO. I årskurs 1 tränar barnet talen till 20, tiokompisar, hel och halv timme, bokstäverna och att ljuda ihop ord. I årskurs 4 väntar decimaltal, bråk, procent, area, ekvationer, division, tempus, ordspråk, Norden och planeterna.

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

SYSKON
Upp till fyra barn kan spela på samma enhet, var och en med egen figur, årskurs, plånbok och album.

VECKANS ORD, LÄXA OCH RAPPORT
Skriv in veckans stavningsord, så läser fröken upp dem och barnet skriver. Välj veckans läxa, som blir dagens första uppdrag. Veckans rapport visar lektioner, minuter, nivåer och vad som blev fel flest gånger, och fröken tar upp felen igen nästa lektion. Ett nivåtest väljer rätt nivå i varje ämne.

FÖR FÖRÄLDRAR
Ingen reklam, inga konton och ingen chatt. Allt lärande är gratis. Frivilliga extrapaket (spelpengar och saker att pynta med) finns bara på föräldrasidan, bakom en spärr som bara vuxna klarar – inget i spelet ber barnet att köpa. Påminnelser att träna slår du på eller av där. Allt sparas på enheten, och appen fungerar utan internet. Har barnet inte tränat på några dagar kan fröken skicka en påminnelse, med en liten gåva i spelet när barnet kommer tillbaka.
```

**What's New**
```
• Årskurs 1: 51 nya nivåer med talen till 20, klockan, bokstäverna och att ljuda ihop ord.
• Syskon: upp till fyra barn spelar på samma enhet, var och en med egen figur och årskurs.
• Påminnelserna: har barnet inte tränat på några dagar skickar fröken en påminnelse, och den som kommer tillbaka får en gåva till gallerian.
• Rättat: «Ställ klockan på sex» och svarsrutan i Skriv ordet på liten skärm.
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
Hello, thank you for reviewing Pixelskolan.

Pixelskolan ("the pixel school") is a free school game in Swedish for children in grades 1 to 4 (ages 7–10). The player chooses a grade, creates a character, sits down at a desk and solves tasks on the blackboard: maths, multiplication tables, telling the time, Swedish, English, science and social studies (Swedish curriculum Lgr22). Answers are typed with buttons in the app. Five tasks give a break, and the stars become in-game money for a pixel-art mall.

HOW TO USE IT
No login. Tap "Årskurs 4", create a character, tap "Spara" (save), then "Börja skolan". A short guide highlights the real buttons (tap the highlighted button to continue, or "Hoppa över" to skip). Tap the desk marked "LEDIG" to start a lesson, type the answer and tap the green "Klar". After five tasks, tap "Gå till gallerian".

NEW IN 1.5
- Grade 1 (51 levels).
- Siblings: up to four children on the same device, each with their own character and progress ("Vem spelar?" at start; adding a sibling there requires the parental gate). Stored on the device only.
- Push notifications from my own server (pixelskolan.8bitcat.io), only for players who answered "Ja tack" to the reminder question after the second lesson (the same question and iOS permission as the local reminders since 1.3). The app sends only the APNs device token, the time-zone offset and when the app was last opened – no name, no account, nothing about the child. The server sends at most three come-back reminders from the teacher (after 3, 7 and 14 days without opening the app, 16–18 local time, then nothing) and occasionally short game news (e.g. a new grade). No advertising. Turning reminders off on the parents page deletes the token; unused tokens are deleted after 5 weeks. A player returning after 3+ days gets 300 in-game kronor.

EARLIER FEATURES
- The In-App Event "Jullovskalendern" (20 Dec–6 Jan) deep-links to pixelskolan://julkalendern, which opens the calendar in the classroom.
- Parents page ("?" → "För föräldrar"): "Veckans rapport" (weekly report, on the device). Behind the parental gate (product of two two-digit numbers, e.g. 14 · 17, then "Fortsätt"): "Veckans ord" (spelling words the teacher reads aloud with the built-in voice), "Veckans läxa", "Betygsätt och tipsa" (rate link and the standard iOS share sheet with the App Store link – the only share function), "Fler spel" (my other 4+ apps) and "Extrapaket".
- In-app purchases ONLY for parents, behind the gate: Startpaketet, Fyrans paket, Allt-paketet (non-consumable) and Pengapåse (consumable) – in-game money and cosmetics only. All learning is free and nothing asks the child to buy. "Återställ köp" is in the same window.
- Game Center leaderboard and 12 achievements (silent sign-in). Local reminders at most once a day at 16:00. Apple's standard review prompt may appear after a lesson, after a few weeks of use.

DATA AND SERVICES
No accounts, login, chat, user-to-user content, advertising or analytics. Progress is stored on the device and the app works offline. Game content can update itself from my GitHub Pages site (8bitcat.github.io/pixelskolan). "Läs upp" uses the built-in text-to-speech voice. The only data leaving the device is the push token above (App Privacy: Device ID, App Functionality, not linked, no tracking). Privacy policy: https://8bitcat.github.io/pixelskolan/integritet.html

THIRD-PARTY MATERIAL
Graphics are my own, except furniture sprites from a purchased commercial asset pack (EmanuelleDev). Music and sound effects are CC0, fonts SIL Open Font License.

REGIONAL DIFFERENCES
None. All text in the app is in Swedish.
```
