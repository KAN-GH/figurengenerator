#!/usr/bin/env node
/* Figurengenerator – Kommandozeile
 * Zeichnet Figuren mit demselben Kern wie die Mathe- und Physik-Apps (apps/*.html).
 * Der Kern wird bei jedem Aufruf direkt aus den HTML-Dateien gelesen: Wer die Apps
 * im Ordner apps/ austauscht, aktualisiert damit auch dieses Werkzeug.
 *
 *   node fg.js liste                         alle Figurentypen
 *   node fg.js schema <id>                   Einstellungen und Beispiele eines Typs
 *   node fg.js render <id> [Optionen]        Figur als PNG/SVG
 *
 * Optionen für render:
 *   --beispiel N        Beispiel N (ab 1) als Ausgangspunkt
 *   --p '<json>'        Einstellungen (überschreiben das Beispiel)
 *   --p-datei f.json    Einstellungen aus Datei (auch Parameter-Text aus der App)
 *   --out pfad/name     Dateiname ohne Endung (Standard: ./Figur_<id>)
 *   --loesung auto|ja|nein|beide   auto (Standard): Aufgabe und Lösung, falls verschieden
 *   --format png|svg|png,svg       Standard: png
 *   --dpi 300
 * Ausgabe auf stdout: JSON mit Dateien, Größe in mm, Warnungen, App-Link.
 * Nur Node-Bordmittel; PNG über rsvg-convert, ersatzweise @resvg/resvg-js.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os');
const { execFileSync } = require('child_process');

const WURZEL = path.resolve(__dirname, '..');
const APPS = { 'Mathe-Apps.html': 'Mathematik', 'Physik-Apps.html': 'Physik' };
const KONFIG = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'konfig.json'), 'utf8')); } catch (e) { return {}; } })();

function fehler(t) { process.stderr.write('Fehler: ' + t + '\n'); process.exit(1); }

// ---------- Kern aus den Apps laden ----------
function ladeKerne() {
  const r = [];
  for (const datei of Object.keys(APPS)) {
    const pfad = path.join(WURZEL, 'apps', datei);
    if (!fs.existsSync(pfad)) continue;
    const html = fs.readFileSync(pfad, 'utf8');
    const m = html.match(/<script>(\/\* Figurengenerator[^\n]*Kern[\s\S]*?)<\/script>/);
    if (!m) fehler('Kern in ' + datei + ' nicht gefunden.');
    const kasten = { module: { exports: {} }, console: console };
    vm.runInNewContext(m[1], kasten, { filename: datei });
    r.push({ datei: datei, FG: kasten.module.exports });
  }
  if (!r.length) fehler('Keine App in ' + path.join(WURZEL, 'apps') + ' gefunden.');
  return r;
}
const KERNE = ladeKerne();
function finde(id) {
  for (const k of KERNE) if (k.FG.nachId[id]) return k;
  fehler('Unbekannter Figurentyp „' + id + '“. Liste: node fg.js liste');
}

// ---------- Argumente ----------
const args = process.argv.slice(2), befehl = args.shift();
const opt = {}; const frei = [];
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) { const k = args[i].slice(2); const v = (args[i + 1] && !args[i + 1].startsWith('--')) ? args[++i] : true; opt[k] = v; }
  else frei.push(args[i]);
}

// ---------- PNG ----------
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
// pHYs-Block setzen (vorhandenen ersetzen), damit Word und OneNote die Originalgröße übernehmen
function mitDpi(buf, dpi) {
  const ppm = Math.round(dpi / 0.0254), teile = [buf.subarray(0, 8)];
  let i = 8;
  while (i < buf.length) {
    const len = buf.readUInt32BE(i), typ = buf.toString('ascii', i + 4, i + 8), ende = i + 12 + len;
    if (typ !== 'pHYs') teile.push(buf.subarray(i, ende));
    if (typ === 'IHDR') {
      const ch = Buffer.alloc(21); ch.writeUInt32BE(9, 0); ch.write('pHYs', 4, 'ascii');
      ch.writeUInt32BE(ppm, 8); ch.writeUInt32BE(ppm, 12); ch[16] = 1; ch.writeUInt32BE(crc32(ch.subarray(4, 17)), 17);
      teile.push(ch);
    }
    i = ende;
  }
  return Buffer.concat(teile);
}
let schriftGeprueft = false;
function schriftenSichern() {
  if (schriftGeprueft) return; schriftGeprueft = true;
  try { if (/Liberation Serif/.test(execFileSync('fc-list', [':family'], { encoding: 'utf8' }))) return; } catch (e) { return; }
  // Liberation Serif fehlt: mitgelieferte Schriften installieren (nur im Benutzerordner)
  const ziel = path.join(os.homedir(), '.local', 'share', 'fonts', 'figurengenerator');
  fs.mkdirSync(ziel, { recursive: true });
  for (const f of fs.readdirSync(path.join(__dirname, 'schriften'))) if (f.endsWith('.ttf')) fs.copyFileSync(path.join(__dirname, 'schriften', f), path.join(ziel, f));
  try { execFileSync('fc-cache', ['-f', ziel]); } catch (e) { }
}
function png(svg, breiteMm, hoeheMm, dpi) {
  const W = Math.round(breiteMm * dpi / 25.4), H = Math.round(hoeheMm * dpi / 25.4);
  schriftenSichern();
  let roh;
  try {
    roh = execFileSync('rsvg-convert', ['-f', 'png', '-w', String(W), '-h', String(H), '-b', 'white'], { input: svg, maxBuffer: 1 << 28 });
  } catch (e) {
    let Resvg;
    try { Resvg = require(path.join(__dirname, 'node_modules', '@resvg', 'resvg-js')).Resvg; }
    catch (e2) { fehler('Weder rsvg-convert noch @resvg/resvg-js verfügbar. Einmalig: npm install --prefix ' + __dirname + ' @resvg/resvg-js@2.6.2'); }
    const schriften = fs.readdirSync(path.join(__dirname, 'schriften')).filter(f => f.endsWith('.ttf')).map(f => path.join(__dirname, 'schriften', f));
    roh = Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: W }, background: 'white', font: { fontFiles: schriften, loadSystemFonts: true, defaultFontFamily: 'Liberation Serif' } }).render().asPng());
  }
  return mitDpi(roh, dpi);
}

// ---------- App-Link ----------
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function appLink(k, id, p, loesung) {
  const basis = KONFIG.pages; if (!basis) return null;
  return basis.replace(/\/?$/, '/') + 'apps/' + k.datei + '#/' + id + '/' + b64(JSON.stringify({ p: p, l: !!loesung }));
}

// ---------- Befehle ----------
if (befehl === 'liste') {
  for (const k of KERNE) {
    console.log('\n## ' + APPS[k.datei] + ' (' + k.datei + ', Version ' + k.FG.version + ')');
    k.FG.generatoren.forEach(g => console.log('- ' + g.id + ' – ' + g.titel + ': ' + g.kurz));
  }
} else if (befehl === 'schema') {
  const id = frei[0] || fehler('Figurentyp fehlt: node fg.js schema <id>');
  const g = finde(id).FG.nachId[id];
  const zeig = (f, ein) => {
    if (f.t === 'titel') { console.log('\n' + ein + '### ' + f.l + (f.hilfe ? ' – ' + f.hilfe : '')); return; }
    let z = ein + '- ' + f.k + ' [' + f.t + '] „' + f.l + '“ Standard: ' + JSON.stringify(f.d);
    if (f.o) z += ' Werte: ' + f.o.map(o => o[0] + (o[1] !== o[0] ? '=' + o[1] : '')).join(' | ');
    if (f.show) z += ' (nur wenn ' + f.show.toString().replace(/\s+/g, ' ').replace(/^\(?\w*\)?\s*=>\s*/, '') + ')';
    if (f.t === 'liste') z += ' max ' + (f.max || '∞') + ', Einträge mit:';
    console.log(z);
    if (f.t === 'liste') f.felder.forEach(ff => zeig(ff, ein + '    '));
  };
  console.log('# ' + g.id + ' – ' + g.titel + ' (' + g.fach + ')\n' + g.kurz);
  console.log('\nZahlenfelder sind Text: Dezimalkomma, Terme wie sqrt(2), 2pi, 3/4 erlaubt. Typ mass = {v: Wert, m: wert|name|beides|luecke|keine, n: Name}.');
  g.schema.forEach(f => zeig(f, ''));
  console.log('\n### Beispiele (--beispiel N)');
  g.beispiele.forEach((b, i) => console.log((i + 1) + '. ' + b.n + '  ' + JSON.stringify(b.p)));
} else if (befehl === 'render') {
  const id = frei[0] || fehler('Figurentyp fehlt: node fg.js render <id>');
  const k = finde(id), FG = k.FG, g = FG.nachId[id];
  let p = {};
  if (opt.beispiel) { const b = g.beispiele[+opt.beispiel - 1]; if (!b) fehler('Beispiel ' + opt.beispiel + ' gibt es nicht (1–' + g.beispiele.length + ').'); p = FG.klon(b.p); }
  const lies = (t, quelle) => { try { return JSON.parse(t); } catch (e) { fehler('Kein gültiges JSON in ' + quelle + ': ' + e.message); } };
  let lsgVorgabe = null;
  if (opt['p-datei']) { const d = lies(fs.readFileSync(opt['p-datei'], 'utf8'), opt['p-datei']); if (d && d.p && d.generator) { if (d.generator !== id) fehler('Parameter-Datei gehört zu „' + d.generator + '“.'); lsgVorgabe = d.loesung; Object.assign(p, d.p); } else Object.assign(p, d); }
  if (opt.p) Object.assign(p, lies(opt.p, '--p'));
  p = FG.vervollstaendige(id, p);
  const formate = String(opt.format || 'png').split(',');
  const dpi = +opt.dpi || 300, basis = opt.out || ('Figur_' + id);
  const modus = opt.loesung || (lsgVorgabe != null ? (lsgVorgabe ? 'ja' : 'nein') : 'auto');
  const rA = FG.render(id, p, { loesung: false }), rL = FG.render(id, p, { loesung: true });
  const varianten = modus === 'ja' ? [['', rL, true]] : modus === 'nein' ? [['', rA, false]]
    : (modus === 'beide' || rA.svg !== rL.svg) ? [['_Aufgabe', rA, false], ['_Loesung', rL, true]] : [['', rA, false]];
  fs.mkdirSync(path.dirname(path.resolve(basis)), { recursive: true });
  const dateien = [];
  for (const [zus, r, l] of varianten) {
    if (formate.includes('svg')) { const f = basis + zus + '.svg'; fs.writeFileSync(f, '<?xml version="1.0" encoding="UTF-8"?>\n' + r.svg); dateien.push(f); }
    if (formate.includes('png')) { const f = basis + zus + '.png'; fs.writeFileSync(f, png(r.svg, r.breite, r.hoehe, dpi)); dateien.push(f); }
  }
  const param = { generator: id, loesung: modus === 'ja', p: p };
  const pf = basis + '_Parameter.json'; fs.writeFileSync(pf, JSON.stringify(param, null, 1)); dateien.push(pf);
  console.log(JSON.stringify({
    figur: g.titel, app: k.datei, dateien: dateien, groesse_mm: [rA.breite, rA.hoehe], groesse_loesung_mm: [rL.breite, rL.hoehe],
    loesung_unterscheidet_sich: rA.svg !== rL.svg, warnungen: [...new Set(rA.warnungen.concat(rL.warnungen))],
    beschriftungskonflikte: Math.max(rA.konflikte, rL.konflikte), app_link: appLink(k, id, p, modus === 'ja')
  }, null, 1));
} else {
  console.log('Aufruf: node fg.js liste | schema <id> | render <id> [--beispiel N] [--p JSON] [--p-datei f.json] [--out name] [--loesung auto|ja|nein|beide] [--format png,svg] [--dpi 300]');
  process.exit(befehl ? 1 : 0);
}
