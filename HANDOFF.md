# HANDOFF: weiter am Mac

Stand: 2027-01-02. Erst diese Datei lesen, dann `CLAUDE.md` und `STATUS.md`. Nach dem Übernehmen kann sie gelöscht werden.

## Wo was liegt

| Branch | Inhalt | Stand |
|---|---|---|
| `main` | Live-Version (Netlify), noch **mit** Server-Abgleich über Strato | live |
| `claude/periodenbeginn-vormonat-bug-wg5kdd` | iPhone-App, Server entfernt, Fehlerkorrekturen, Datenschutz- und Hilfeseiten | **aktueller Arbeitsstand**, [PR 10](https://github.com/keptnahab/sharecycle/pull/10) offen, ohne Konflikt mit `main` |
| `claude/peaceful-dirac-rgsjrz` | Namensrecherche (`NAMEN.md`, Abschnitt in `STATUS.md`) und dieses Handoff | nur Doku, noch in keinem PR |
| `claude/lucid-ptolemy-3idwfg` | Namensrecherche | vollständig in `peaceful-dirac` enthalten |

Weiterarbeiten auf dem Branch von PR 10 und `claude/peaceful-dirac-rgsjrz` dort hineinmergen (als Probe ohne Konflikt geprüft). Der Name des PR-Branches ist historisch und sagt nichts über den Inhalt.

Achtung: `CLAUDE.md` und `STATUS.md` auf `main` sind älter und beschreiben noch den Server-Abgleich. Es gilt die Fassung aus PR 10.

## Entschieden

- Keine Daten auf einem Server (2027-01-02). Geteilt wird nur über den Link (`#p=`); nach neuen Einträgen bietet die App „Neuen Link senden“ an.
- iPhone-App mit Capacitor 8 aus demselben Code, Bundle-ID `eu.kuehbandner.sharecycle`.

## Offen: Entscheidungen von Michael

1. **Name behalten oder umbenennen?** Vor dem ersten App-Store-Upload klären, weil Bundle-ID, Domain und Store-Texte daran hängen. Empfehlungen: Mitmond (deutsch), Nearphase oder Ebbuna (international). Markenregister und Google Play sind für keinen Namen geprüft, der App Store nur teilweise. Details in `STATUS.md`, Liste in `NAMEN.md`.
2. **Domain und Kontakt-E-Mail.** Die E-Mail fehlt auf den vier Datenschutz- und Hilfeseiten.

## Offen: Arbeit, in dieser Reihenfolge

1. Kontakt-E-Mail eintragen, dann `npm run release:check`.
2. PR 10 mergen. Das geht sofort live.
3. iPhone-App auf einem echten iPhone testen. Bisher lief nur der Simulator-Test (bestanden).
4. Apple-Developer-Konto und Einreichen: `APPSTORE.md`, Abschnitt 1. Vor dem ersten Upload muss `BASE()` auf die endgültige Domain zeigen.
5. Strato aufräumen, erst wenn nach dem Merge alle mit altem automatischem Link die Web-App einmal geöffnet haben: `api.php` und `/sharecycle/data` löschen, `index.php` behalten. Danach `sync-server/` und `oldshare.js` entfernen.

## Befehle (in `sharecycle-pwa/`)

- `npm install`: einmal nach dem Branchwechsel, es gibt neue Pakete
- `npm run dev`: Vorschau auf localhost:5173
- `npm run ios`: App bauen und Xcode öffnen
- `npm run ios:test`: Selbsttest im Simulator
