---
name: figurengenerator
description: Erzeugt Figuren und Skizzen für Mathematik, Physik und NuT (Arbeitsblatt, Hefteintrag, Leistungsnachweis, Erwartungshorizont) im Hausstil mit dem Figurengenerator, z. B. Graphen, Körper, Netze, Dreiecke, Baumdiagramm, Verteilungen, Schaltpläne, Kräfte, Linsen, Feldlinien.
---

# Figurengenerator

Zeichnet Figuren mit demselben Kern wie die Mathe- und Physik-Apps der Lehrkraft. Ergebnis: PNG mit 300 dpi in Originalgröße (Word und OneNote übernehmen die Größe in mm), Aufgabe und Lösung getrennt, dazu der Parameter-Text für die App.

Nutze diesen Skill, sobald eine Figur für Mathe, Physik oder NuT gebraucht wird und ein Figurentyp passt. Zeichne dann nicht selbst ein SVG. Passt kein Typ, sag das in einem Satz und zeichne im Hausstil (unten) von Hand.

## Einrichtung (einmal pro Sitzung)

```bash
test -d /tmp/figurengenerator || git clone --depth 1 https://github.com/KAN-GH/figurengenerator /tmp/figurengenerator
FG="node /tmp/figurengenerator/werkzeug/fg.js"
```

Schlägt das Klonen fehl (kein Netz), sag es und bitte darum, die ZIP-Datei des Repos oder `Mathe-Apps.html`/`Physik-Apps.html` anzuhängen. Mit den HTML-Dateien: Ordner `/tmp/figurengenerator/apps/` anlegen, Dateien dort unter diesen Namen ablegen und `werkzeug/fg.js` aus dem ZIP verwenden.

## Ablauf

1. **Typ wählen:** `$FG liste`
2. **Einstellungen lesen:** `$FG schema <id>`. Vom passendsten Beispiel ausgehen und nur die abweichenden Werte setzen.
3. **Zeichnen:**
   ```bash
   $FG render <id> --beispiel N --p '{"…":"…"}' --out <Name>
   ```
   - `--loesung auto` (Standard): enthält die Figur Lösungselemente, entstehen `<Name>_Aufgabe.png` und `<Name>_Loesung.png`, sonst `<Name>.png`. Dazu immer `<Name>_Parameter.json`.
   - SVG nur auf Wunsch: `--format png,svg`.
   - Parameter-Text aus der App (JSON mit `generator`, `loesung`, `p`) übernehmen: `--p-datei datei.json`.
4. **Prüfen, bevor du lieferst:**
   - `warnungen` in der Ausgabe lesen und beheben.
   - Jede PNG mit dem Read-Tool ansehen. Überlappen Beschriftungen oder liegen sie ungünstig, Einstellungen ändern (Lage, Drehung, Bereich) oder einzelne Beschriftungen verschieben: `"_lab": {"<Beschriftungstext>": [dx, dy]}` in mm, bei Wiederholung `"Text#2"`.
   - Fachlich gegenprüfen: Passen Werte, Maßstab, Einheiten und Bezeichnungen zur Aufgabe? Lösungselemente dürfen in der Aufgabenfassung nicht sichtbar sein.
5. **Liefern:**
   - PNGs und `_Parameter.json` mit SendUserFile schicken. Wenn `app_link` nicht null ist, den Link nennen: Er öffnet die Figur zum Weiterbearbeiten in der App.
   - Baust du gerade ein Dokument (Doc, Word, Folien), die PNG dort einfügen, mit der Breite aus `groesse_mm`.

## Dateinamen

- Für Leistungsnachweise das Schema der Lehrkraft plus Abbildungsnummer: `2526_Ph_K12_SA1_Abb1` (ergibt `…_Abb1_Aufgabe.png`, `…_Abb1_Loesung.png`).
- Sonst kurz und sprechend: `Linse_reelles_Bild`, `Parabel_Tangente`.

## Eingaben

- Zahlenfelder sind Text: Dezimalkomma (`2,5`), Terme (`0,5x^2 - 1`, `2^x`, `sin(x)`, `sqrt(x)`, `1/(x-1)`, `|x|`), Werte wie `sqrt(2)`, `2pi`, `3/4` werden als √2, 2π, 3/4 beschriftet.
- Indizes mit Unterstrich: `h_a`, `F_G`, `R_1`. Einzelbuchstaben werden kursiv gesetzt.
- Typ `mass`: `{"v": Wert, "m": "wert|name|beides|luecke|keine", "n": Name}`.
- Listen (Graphen, Punkte, Bauteile …) als Arrays von Objekten. Fehlende Felder ergänzt das Werkzeug mit Standardwerten.

## Hausstil (auch für Figuren von Hand)

1 SVG-Einheit = 1 mm, Liberation Serif/Times 3,9 mm (≈ 11 pt), Linien 0,35 mm, Graphen und Kraftpfeile 0,5 mm, Raster 0,15 mm in #b9b9b9, Lösungen in Rot #c00000, Dezimalkomma, echtes Minuszeichen (−), Variablen kursiv, Einheiten aufrecht, Winkel nach Schulkonvention (α bei A, Bezeichnung gegen den Uhrzeigersinn).

## Aktualisierung

Die Lehrkraft pflegt die Apps im Repo unter `apps/`. Das Werkzeug liest den Zeichenkern bei jedem Aufruf aus diesen Dateien, daher wird ohne weiteres Zutun die aktuelle Fassung genutzt.
