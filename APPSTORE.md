# App Store: Veröffentlichung der iPhone-App

Stand: 2026-12-29. Die App ist als Capacitor-Projekt fertig vorbereitet (`sharecycle-pwa/ios`). Diese Datei führt durch alles, was noch nötig ist. Sie ersetzt die Checkliste vom 2026-07-09, die noch von „nur Doku“ und „kein Server“ ausging.

## 1. Was nur Michael tun kann

- [ ] **Apple Developer Program** abschließen: developer.apple.com/programs, 99 USD pro Jahr, Apple-Account mit Zwei-Faktor-Anmeldung. Als Einzelperson steht der eigene Name im Store.
- [ ] **Platzhalter ausfüllen** in `sharecycle-pwa/public/`: `datenschutz.html`, `privacy.html`, `hilfe.html`, `support.html` (`[DATUM]`, `[NAME UND ANSCHRIFT]`, `[KONTAKT-E-MAIL]`). `npm run release:check` zeigt, was noch fehlt. Die Texte sind Entwürfe und keine Rechtsberatung; es geht um Gesundheitsdaten, also am besten kurz prüfen lassen.
- [ ] **Branch in `main` übernehmen**, damit die vier Seiten online sind. Apple prüft die Adressen.
- [ ] **Bundle-ID bestätigen**: eingetragen ist `eu.kuehbandner.sharecycle`. Nach dem ersten Hochladen ist sie nicht mehr änderbar. Ändern: `capacitor.config.json`, in Xcode unter „Signing & Capabilities“ und zweimal in `.github/workflows/ios.yml`.
- [ ] **Auf einem echten iPhone testen** (Abschnitt 3).

## 2. Bauen und hochladen

Voraussetzung: Mac mit Xcode 26 oder neuer (Pflicht von Apple seit 28.04.2026) und Node 22 oder neuer.

```bash
cd sharecycle-pwa
npm install
npm run ios:test   # baut die App und testet sie im Simulator, am Ende steht „Alles in Ordnung.“
npm run ios        # baut die App, gleicht das Projekt ab und öffnet Xcode
```

1. In Xcode links „App“ wählen, dann „Signing & Capabilities“, dort dein Team auswählen.
2. Oben dein iPhone auswählen, ▶ drücken und Abschnitt 3 durchgehen.
3. In App Store Connect: „Apps“ → „+“ → „Neue App“, Plattform iOS, Primärsprache Englisch (USA), Bundle-ID wie oben, SKU `sharecycle-ios`.
4. In Xcode als Ziel „Any iOS Device“ wählen, „Product“ → „Archive“, dann „Distribute App“ → „App Store Connect“.
5. In App Store Connect den Build erst über TestFlight installieren, danach der Version 1.0.0 zuordnen und einreichen.

Nach jeder Änderung am Web-Code `npm run ios:sync` ausführen, sonst enthält die App den alten Stand. Vor jedem weiteren Upload die Build-Nummer in Xcode erhöhen.

## 3. Test auf dem iPhone

- [ ] Ersteinrichtung, Name mit Tastatur eingeben, Datum wählen
- [ ] Tag gedrückt halten: kurzes Vibrieren, Periode und PMS eintragen und wieder entfernen
- [ ] Teilen: das Teilen-Menü öffnet sich, der Link öffnet auf einem zweiten Gerät den Kalender, eine Änderung kommt dort an, „Teilen beenden“ wirkt
- [ ] Erinnerungen einschalten, Erlaubnis erscheint. Danach auch einmal ablehnen: Hinweis erscheint
- [ ] „Apple Kalender“: Erlaubnis erscheint, Einträge stehen am richtigen Tag
- [ ] „Google Kalender“, Datenschutz und Hilfe öffnen sich in Safari
- [ ] Flugmodus, App ganz schließen und neu starten: Kalender ist da
- [ ] Helles Design: Uhrzeit und Akku oben sind lesbar
- [ ] Alle Daten löschen

## 4. Texte für App Store Connect

Kategorie: Gesundheit und Fitness, zweite Kategorie Lifestyle. Preis: kostenlos.

### Englisch (Primärsprache)

| Feld | Text | Zeichen |
|---|---|---|
| Name | ShareCycle: Cycle & Partner | 27/30 |
| Untertitel | Share cycles, understand PMS | 28/30 |
| Werbetext | New as an iPhone app: with discreet reminders and entries in your Apple Calendar. | 81/170 |
| Keywords | `period,tracker,menstrual,ovulation,calendar,fertile,couple,private,reminder,luteal,relationship,log` | 99/100 |
| Support-URL | https://sharecycleapp.netlify.app/support.html | |
| Datenschutz-URL | https://sharecycleapp.netlify.app/privacy.html | |

Beschreibung (1128/4000):

```text
ShareCycle is your private cycle calendar. And if you like, your partner sees exactly what you want to show.

YOUR CALENDAR
• Period, follicular phase, ovulation, luteal phase and PMS at a glance
• Press and hold a day, log the start, done
• Logged days are solid, estimated days are striped
• Past months stay exactly as they were

SHARE IT YOUR WAY
• You choose which phases are displayed
• Your partner needs no app, the link opens in the browser
• Optional short tips on what helps in each phase
• Changes arrive automatically, and you can stop sharing at any time

PRIVATE
• No account, no ads, no tracking
• Your data stays on your device
• With automatic updates, what you share is end-to-end encrypted. Only someone with the link can read it
• Reminders show only a neutral note on the lock screen

ALSO
• Add predicted days to your Apple Calendar
• Light and dark theme, English and German
• The calendar works without internet

All predictions are estimates. ShareCycle is not a medical device, is not suitable for contraception and does not replace medical advice. Talk to your doctor before making medical decisions.
```

### Deutsch

| Feld | Text | Zeichen |
|---|---|---|
| Name | ShareCycle: Zyklus & Partner | 28/30 |
| Untertitel | Zyklus teilen, PMS verstehen | 28/30 |
| Werbetext | Neu als iPhone-App: mit diskreten Erinnerungen und Eintrag in deinen Apple Kalender. | 84/170 |
| Keywords | `periode,menstruation,eisprung,kalender,tracker,fruchtbar,tage,paar,privat,erinnerung,beziehung,phase` | 100/100 |
| Support-URL | https://sharecycleapp.netlify.app/hilfe.html | |
| Datenschutz-URL | https://sharecycleapp.netlify.app/datenschutz.html | |

Beschreibung (1317/4000):

```text
ShareCycle ist dein privater Zykluskalender. Und wenn du möchtest, sieht dein Partner oder deine Partnerin genau das, was du zeigen willst.

DEIN KALENDER
• Periode, Follikelphase, Eisprung, Lutealphase und PMS auf einen Blick
• Einen Tag gedrückt halten, Beginn eintragen, fertig
• Eingetragene Tage sind ausgefüllt, geschätzte gestreift
• Vergangene Monate bleiben, wie sie waren

TEILEN, WIE DU ES WILLST
• Du wählst, welche Phasen angezeigt werden
• Dein Partner braucht keine App, der Link öffnet sich im Browser
• Auf Wunsch mit kurzen Hinweisen, was in welcher Phase guttut
• Änderungen kommen automatisch an, und du kannst das Teilen jederzeit beenden

PRIVAT
• Kein Konto, keine Werbung, kein Tracking
• Deine Daten liegen auf deinem Gerät
• Beim automatischen Aktualisieren ist das Geteilte Ende-zu-Ende-verschlüsselt. Lesen kann es nur, wer den Link hat
• Erinnerungen zeigen auf dem Sperrbildschirm nur einen neutralen Hinweis

AUSSERDEM
• Voraussichtliche Tage in den Apple Kalender eintragen
• Helles und dunkles Design, Deutsch und Englisch
• Der Kalender funktioniert auch ohne Internet

Alle Vorhersagen sind Schätzungen. ShareCycle ist kein Medizinprodukt, eignet sich nicht zur Verhütung und ersetzt keinen ärztlichen Rat. Sprich vor medizinischen Entscheidungen mit deiner Ärztin oder deinem Arzt.
```

### Screenshots

Fertig in `appstore/screenshots/en` und `/de`, je fünf Bilder in 1320 × 2868 (6,9 Zoll). Apple verkleinert sie für andere iPhones. iPad-Bilder entfallen, weil die App nur für iPhone eingetragen ist. Die Bilder sind im Browser aus dem echten App-Code erzeugt.

Ab April 2027 verlangt Apple zusätzlich Bilder für das iPhone Duo, wenn mit dem iOS-27.1-SDK oder neuer gebaut wird.

## 5. Antworten auf Apples Fragen

| Frage | Antwort | Begründung |
|---|---|---|
| App-Datenschutz | „Daten werden nicht erfasst“ | Apple meint mit „erfassen“, dass Daten in lesbarer Form gespeichert werden. Der Server hat nur verschlüsselte Inhalte ohne Schlüssel. Der tägliche Prüfwert der IP-Adresse dient nur dem Schutz vor Missbrauch. Das ist unsere Einschätzung, die Verantwortung für die Angabe liegt bei Michael. |
| Verschlüsselung | nur Verschlüsselung des Betriebssystems | HTTPS und Web Crypto (AES-GCM) von iOS. In der Info.plist steht deshalb `ITSAppUsesNonExemptEncryption = NO`, die Frage erscheint nicht. |
| Altersfreigabe | „Health or Wellness Topics“: ja. „Medical or Treatment Information“: nein. Alles andere: nein | Die Stufe berechnet Apple. |
| Reguliertes Medizinprodukt | nein | Keine Diagnose, keine Verhütung. Steht so in App, Hilfe und Beschreibung. |
| Händlerstatus (EU, DSA) | selbst einschätzen | Pflichtangabe. Ein kostenloses Hobbyprojekt ist laut Apple eher „kein Händler“. Als Händler werden Adresse, Telefon und E-Mail im Store veröffentlicht. |
| Inhalte Dritter, Werbung | nein | |

### Hinweis für die Prüfer (Feld „Review Notes“)

```text
No account or login is needed. On first launch, tap "Start", pick a recent date and tap "Save".

Native features:
- Press and hold a day in the calendar to log a period or PMS start (haptic feedback).
- Settings > Reminders: local notifications. The text is deliberately neutral, for privacy on the lock screen.
- Share > Apple Calendar: adds predicted days with write-only calendar access.
- Share > Share link: system share sheet. The partner opens the link in a browser and needs no app.

The calendar works fully offline. All data stays on the device. Only if the user shares a link with "Update automatically" on is the shared calendar uploaded, end-to-end encrypted. We hold no key and cannot read it.

Predictions are calendar-based estimates. The app states that they are not suitable for contraception or diagnosis. Method and sources: Settings > Help & sources.
```

## 6. Risiken bei der Prüfung

- **Richtlinie 4.2 (nur eine verpackte Website):** Dagegen stehen Teilen-Menü, Erinnerungen, Kalendereintrag, Vibration, Betrieb ohne Internet und lokale Speicherung. Bei einer Ablehnung wäre ein Widget der nächste sinnvolle Schritt.
- **Richtlinie 1.4.1 (medizinische Angaben):** Rechenweg, Quellen und der Rat zum Arztgespräch stehen in der App und auf der Hilfeseite.
- **Der Partner-Link öffnet sich immer im Browser**, auch wenn die App installiert ist. Das direkte Öffnen in der App braucht die Team-ID aus dem Developer-Konto und ist für später vorgemerkt.

## 7. Technik

| Datei | Aufgabe |
|---|---|
| `capacitor.config.json` | App-ID und Name |
| `src/native.ios.js` / `src/native.web.js` | gleiche Funktionen, einmal für iPhone, einmal für Web. `vite.config.js` wählt über `#native` aus |
| `ios/App/App/CalendarPlugin.swift` | Kalendereintrag |
| `ios/App/App/PrivacyInfo.xcprivacy` | Datenschutzmanifest |
| `.github/workflows/ios.yml` | baut die App bei jeder Änderung auf einem GitHub-Mac und startet sie im Simulator |

Capacitor 8 statt 9, weil Version 9 Xcode 27 und Node 24 verlangt.
