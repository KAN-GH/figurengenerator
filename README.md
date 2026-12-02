# Figurengenerator (Mathe- und Physik-Apps)

Figuren für Arbeitsblätter und Leistungsnachweise im Hausstil: 1 SVG-Einheit = 1 mm, Liberation Serif/Times, Dezimalkomma, echtes Minuszeichen, Lösungselemente in Rot (#c00000).

## Inhalt

| Pfad | Zweck |
|---|---|
| `index.html` | Startseite für GitHub Pages (Links zu beiden Apps) |
| `apps/Mathe-Apps.html` | App Mathematik (16 Figurentypen) |
| `apps/Physik-Apps.html` | App Physik (15 Figurentypen) |
| `werkzeug/fg.js` | Kommandozeile für Claude: zeichnet mit demselben Kern wie die Apps |
| `werkzeug/konfig.json` | Adresse der GitHub-Pages-Seite (für Bearbeitungslinks) |
| `skill/SKILL.md` | Anleitung des Claude-Skills (Kopie zur Dokumentation) |
| `werkzeug/schriften/` | Liberation Serif (SIL OFL 1.1), falls im System nicht vorhanden |

## Apps aktualisieren

Neue Fassung der App unter **demselben Dateinamen** in `apps/` hochladen. Das Werkzeug liest den Zeichenkern bei jedem Aufruf direkt aus den HTML-Dateien, eine zweite Kopie gibt es nicht. Voraussetzung: Der Kern steht weiterhin in einem eigenen `<script>`-Block, der mit `/* Figurengenerator … Kern` beginnt.

## Kommandozeile

```
node werkzeug/fg.js liste
node werkzeug/fg.js schema koordinatensystem
node werkzeug/fg.js render koordinatensystem --beispiel 2 --out Tangente
node werkzeug/fg.js render linse --p '{"g":"3","f":"2"}' --loesung beide --format png,svg
node werkzeug/fg.js render ebene --p-datei Parameter_aus_der_App.json
```

Ausgabe: PNG mit 300 dpi in Originalgröße (Word und OneNote übernehmen die Größe in mm), bei Lösungselementen getrennt als `_Aufgabe` und `_Loesung`, dazu `_Parameter.json` (wie „Parameter als Text“ in der App) und ein Bearbeitungslink, wenn `konfig.json` gesetzt ist.

PNG-Erzeugung über `rsvg-convert`; ersatzweise `npm install --prefix werkzeug @resvg/resvg-js@2.6.2`.

## Datenschutz

Die Apps und das Werkzeug verarbeiten keine personenbezogenen Daten, laden nichts aus dem Netz und speichern Vorlagen nur im lokalen Browser (localStorage). Sie funktionieren vollständig offline.

Das Schaltplanheft in der Physik-App nutzt Systemschriften und enthält jsPDF 2.5.1 (MIT-Lizenz, © James Hall, yWorks GmbH u. a.) eingebettet für den PDF-Export.
