# ROADMAP.md

Stand: 2026-12-29. Knapper Überblick über erledigte, kurzfristige und spätere Themen. Keine spekulativen Features — abgeleitet aus README, CLAUDE.md und APPSTORE.md.

## Erledigt

- Kernfunktionen: Zyklus-, Perioden- und Eisprung-Vorhersage, Phasenanzeige (Periode, Follikelphase, Eisprung, Lutealphase, PMS)
- Helles/dunkles Farbschema mit phasenspezifischen Farben
- PWA-Grundgerüst: installierbar, offline-fähig, Service Worker via `vite-plugin-pwa`
- Teilen per Link (Hash-Fragment, base64-codiert, kein Server)
- Granulares Teilen: phasenweise Auswahl (statt nur "Vollständig/Minimal") plus optionale partnerfreundliche Erklärtexte pro Phase (`PTXT`)
- Automatisch aktualisierendes Teilen, Ende-zu-Ende-verschlüsselt, mit neutralen Mitteilungen
- iPhone-App (Capacitor) mit Erinnerungen, Kalendereintrag und Teilen-Menü, Store-Texte und Screenshots
- Datenschutz- und Hilfeseiten (DE/EN)
- Deployment auf Netlify mit SPA-Routing

## Kurzfristig

- Veröffentlichung im App Store: offene Schritte in **APPSTORE.md**, Abschnitt 1

## Später / Ideen

- Partner-Link direkt in der App öffnen (Universal Links, braucht die Team-ID)
- Widget für den Home-Bildschirm
- Android-Store-Pfad (Google Play), falls gewünscht
