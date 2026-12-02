---
name: figurengenerator
description: Erzeugt Figuren für Mathe, Physik und NuT im Hausstil. Immer prüfen und nutzen beim Erstellen von Schulaufgaben, Kurzarbeiten, Exen, Klausuren, Tests, Übungsblättern, Erwartungshorizonten und Hefteinträgen, sobald eine Aufgabe eine Figur braucht.
---

# Figurengenerator

Zeichnet Figuren mit demselben Kern wie die Mathe- und Physik-Apps der Lehrkraft. Ergebnis: PNG mit 300 dpi in Originalgröße (Word und OneNote übernehmen die Größe in mm), Aufgabe und Lösung getrennt, dazu der Parameter-Text für die App.

## Wann dieser Skill greift

- **Bei jeder Aufgabenerstellung in Mathe, Physik oder NuT** (Schulaufgabe, Kurzarbeit, Stegreifaufgabe, Klausur, Test, Übungsblatt, Hausaufgabe, Erwartungshorizont, Hefteintrag): Geh jede Teilaufgabe durch und entscheide, ob eine Figur nötig oder hilfreich ist. Passt ein Figurentyp, nutze den Generator. Er muss nicht benutzt werden, wo der Text allein genügt.
- Auch ohne Aufgabe, wenn eine Skizze oder Figur gewünscht ist.
- Passt kein Figurentyp, zeichne nicht stattdessen ein improvisiertes SVG ohne Hinweis: Sag in einem Satz, welche Figur fehlt, und zeichne sie im Hausstil (unten) von Hand oder schlage eine textliche Alternative vor.

## Einrichtung (einmal pro Sitzung)

```bash
test -d /tmp/figurengenerator || git clone --depth 1 https://github.com/KAN-GH/figurengenerator /tmp/figurengenerator
FG="node /tmp/figurengenerator/werkzeug/fg.js"
```

Schlägt das Klonen fehl (kein Netz), sag es und bitte darum, die ZIP-Datei des Repos oder `Mathe-Apps.html`/`Physik-Apps.html` anzuhängen. Mit den HTML-Dateien: Ordner `/tmp/figurengenerator/apps/` anlegen, Dateien dort unter diesen Namen ablegen und `werkzeug/fg.js` aus dem ZIP verwenden.

## Wann eine Figur in eine Aufgabe gehört

| Aufgabe verlangt … | Figur in der Angabe | Figur im Erwartungshorizont |
|---|---|---|
| Ablesen, Deuten, Beschreiben einer Darstellung (Graph, Diagramm, Messgerät, Schaltplan, Feldlinien) | fertige Figur | dieselbe Figur, ggf. mit roten Markierungen |
| Zeichnen, Einzeichnen, Konstruieren, Ergänzen (Graph, Tangente, Strahlengang, Kräfte, Netz, Baumdiagramm) | Vorlage ohne Lösung (leeres Koordinatensystem, Karo, Linse mit Gegenstand) | Lösungsfassung in Rot |
| Berechnen an einer Geometrie- oder Physiksituation (Dreieck, Körper, Strahlensatz, schiefe Ebene, Rolle, Wurf) | beschriftete Skizze mit gegebenen Größen, gesuchte mit „?“ | Skizze mit berechneten Werten in Rot, wenn hilfreich |
| Reine Rechnung oder Begründung ohne Situation | keine | keine |

Typische Zuordnung: Funktionen, Tangente, Steigungsdreieck → `koordinatensystem`; Vektoren, Geraden, Ebenen → `raum`; Brüche, Prozent → `bruch`; Ungleichungen, rationale Zahlen → `zahlenstrahl`; Volumen, Oberfläche → `koerper`, `netze`; Dreiecke, Vierecke, Sätze → `ebene`, `winkel`, `geradenkreuzung`, `strahlensatz`, `vieleck`; Statistik → `daten`; Stochastik → `baumdiagramm`, `verteilung`; Trigonometrie → `einheitskreis`; E-Lehre → `schaltplan`, `induktion`, `messgeraete`; Mechanik → `bewegung`, `wurf`, `schiefe_ebene`, `kraefte`, `rollen`, `messwerte`; Wellen und Optik → `welle`, `linse`, `brechung`; Felder → `feldlinien`; Energie → `energiefluss`; Atom- und Kernphysik → `atom`. Im Zweifel `$FG liste` lesen.

## Ablauf bei einem Leistungsnachweis

1. **Figuren planen**, sobald die Aufgaben feststehen: Liste Abb. 1, Abb. 2 … mit Figurentyp und Zweck (Angabe, Erwartungshorizont oder beides).
2. **Werte abstimmen:** Die Zahlen in der Figur müssen exakt zu Aufgabentext und Erwartungshorizont passen (gleiche Größen, Einheiten, Bezeichnungen, Rundung). Erst die Aufgabe rechnen, dann die Figur mit denselben Werten zeichnen. Gesuchte Größen in der Angabe als „?“ oder Lücke, nie als Wert.
3. **Zeichnen** mit `--loesung auto`: `_Aufgabe.png` kommt in die Angabe, `_Loesung.png` in den Erwartungshorizont. Elemente, die nur die Lösung zeigen soll, in den Einstellungen als „nur in der Lösung (rot)“ setzen.
4. **Größe:** Breite höchstens etwa 170 mm (A4-Satzspiegel), für Figuren neben Text etwa 80 mm. Zu groß oder zu klein: Maßstab bzw. Einheit (`skala`, `ex`, `ey`, `einheit`, `breite`) anpassen statt das Bild zu skalieren, sonst stimmen Schriftgröße und Karo nicht mehr. Soll eingezeichnet werden, auf echten Maßstab achten (1 cm = 1 Einheit, Karo 5 mm).
5. **Einbauen:** Figuren mit „Abb. n“ an der Stelle der Teilaufgabe in das Dokument setzen, in Originalbreite aus `groesse_mm`. Im Erwartungshorizont dieselbe Nummer.
6. **In der Antwort** kurz auflisten, welche Abbildungen entstanden sind, mit App-Link zum Nachbearbeiten.

## Befehle

1. **Typ wählen:** `$FG liste`
2. **Einstellungen lesen:** `$FG schema <id>`. Vom passendsten Beispiel ausgehen und nur die abweichenden Werte setzen.
3. **Zeichnen:**
   ```bash
   $FG render <id> --beispiel N --p '{"…":"…"}' --out <Name>
   ```
   - `--loesung auto` (Standard): enthält die Figur Lösungselemente, entstehen `<Name>_Aufgabe.png` und `<Name>_Loesung.png`, sonst `<Name>.png`. Dazu immer `<Name>_Parameter.json`. `--loesung nein|ja|beide` erzwingt eine Fassung.
   - SVG nur auf Wunsch: `--format png,svg`.
   - Parameter-Text aus der App (JSON mit `generator`, `loesung`, `p`) übernehmen: `--p-datei datei.json`.
4. **Prüfen, bevor du lieferst:**
   - `warnungen` in der Ausgabe lesen und beheben.
   - Jede PNG mit dem Read-Tool ansehen. Überlappen Beschriftungen oder liegen sie ungünstig, Einstellungen ändern (Lage, Drehung, Bereich) oder einzelne Beschriftungen verschieben: `"_lab": {"<Beschriftungstext>": [dx, dy]}` in mm, bei Wiederholung `"Text#2"`.
   - Fachlich gegenprüfen: Passen Werte, Maßstab, Einheiten und Bezeichnungen zur Aufgabe und zum Erwartungshorizont?
   - Die Aufgabenfassung darf nichts verraten: keine roten Elemente, keine gesuchten Werte, keine Lösung durch Maßstab oder Beschriftung.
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
