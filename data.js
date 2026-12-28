// Musica e lezioni.
// Nota: "C4-1:2" = Do centrale, dito 1, 2 tempi (1 se manca). "r" = pausa. "C3+E3+G3-531" = accordo. "|" = stanghetta.
const NAMES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const LET = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => { const x = /^([A-G])(#?)(\d)$/.exec(s); if (!x) throw Error('nota ' + s); return LET[x[1]] + (x[2] ? 1 : 0) + (+x[3] + 1) * 12; };

function parse(str, h) {
  let t = 0; const notes = [], bars = [];
  for (const k of (str || '').trim().split(/\s+/).filter(Boolean)) {
    if (k === '|') { bars.push(t); continue; }
    const x = /^(r|[A-G]#?\d(?:\+[A-G]#?\d)*)(?:-(\d+))?(?::([\d.]+))?$/.exec(k);
    if (!x) throw Error('simbolo ' + k);
    const d = x[3] ? +x[3] : 1;
    if (x[1] !== 'r') x[1].split('+').forEach((p, i) => notes.push({ t, d, m: midi(p), f: x[2] ? +x[2][i] : 0, h }));
    t += d;
  }
  return { notes, bars, len: t };
}

const SONGS = [
  { id: 'martino', t: 'Fra Martino', by: 'Canto popolare', lv: 1, bpm: 92, m: 4, tip: 'La sinistra fa sempre Do e Sol, come le campane.', p: [
    { r: 'C4-1 D4-2 E4-3 C4-1 | C4-1 D4-2 E4-3 C4-1 |', l: 'C3-5:2 G3-1:2 | C3-5:2 G3-1:2 |' },
    { r: 'E4-3 F4-4 G4-5:2 | E4-3 F4-4 G4-5:2 |', l: 'C3-5:2 G3-1:2 | C3-5:2 G3-1:2 |' },
    { r: 'G4-4:.5 A4-5:.5 G4-4:.5 F4-3:.5 E4-2 C4-1 | G4-4:.5 A4-5:.5 G4-4:.5 F4-3:.5 E4-2 C4-1 |', l: 'C3-5:2 G3-1:2 | C3-5:2 G3-1:2 |' },
    { r: 'C4-4 G3-1 C4-4:2 | C4-4 G3-1 C4-4:2 |', l: 'C3-5:4 | C3-5:4 |' }] },
  { id: 'gioia', t: 'Inno alla gioia', by: 'Ludwig van Beethoven', lv: 1, bpm: 96, m: 4, tip: 'Cinque dita su cinque tasti: la mano quasi non si sposta.', p: [
    { r: 'E4-3 E4-3 F4-4 G4-5 | G4-5 F4-4 E4-3 D4-2 | C4-1 C4-1 D4-2 E4-3 | E4-3:1.5 D4-2:.5 D4-2:2 |', l: 'C3-5:4 | G3-1:4 | C3-5:4 | G3-1:4 |' },
    { r: 'E4-3 E4-3 F4-4 G4-5 | G4-5 F4-4 E4-3 D4-2 | C4-1 C4-1 D4-2 E4-3 | D4-2:1.5 C4-1:.5 C4-1:2 |', l: 'C3-5:4 | G3-1:4 | C3-5:4 | G3-1:2 C3-5:2 |' },
    { r: 'D4-2 D4-2 E4-3 C4-1 | D4-2 E4-3:.5 F4-4:.5 E4-3 C4-1 | D4-2 E4-3:.5 F4-4:.5 E4-3 D4-2 | C4-1 D4-2 G3-1:2 |', l: 'G3-1:4 | G3-1:4 | G3-1:4 | D3-4:4 |' },
    { r: 'E4-3 E4-3 F4-4 G4-5 | G4-5 F4-4 E4-3 D4-2 | C4-1 C4-1 D4-2 E4-3 | D4-2:1.5 C4-1:.5 C4-1:2 |', l: 'C3-5:4 | G3-1:4 | C3-5:4 | G3-1:2 C3-5:2 |' }] },
  { id: 'agnellino', t: "L'agnellino di Maria", by: 'Filastrocca inglese', lv: 1, bpm: 96, m: 4, tip: 'Qui la melodia ce l’ha la mano sinistra!', p: [
    { r: 'G4-5:4 | G4-5:4 | F4-4:4 | E4-3:4 |', l: 'E3-3 D3-4 C3-5 D3-4 | E3-3 E3-3 E3-3:2 | D3-4 D3-4 D3-4:2 | E3-3 G3-1 G3-1:2 |' },
    { r: 'G4-5:4 | G4-5:4 | F4-4:4 | E4-3:4 |', l: 'E3-3 D3-4 C3-5 D3-4 | E3-3 E3-3 E3-3 E3-3 | D3-4 D3-4 E3-3 D3-4 | C3-5:4 |' }] },
  { id: 'stellina', t: 'Brilla brilla stellina', by: 'Melodia francese', lv: 1, bpm: 92, m: 4, tip: 'Quando tieni il Sol lungo, hai il tempo di spostare la mano.', p: [
    { r: 'C4-1 C4-1 G4-4 G4-4 | A4-5 A4-5 G4-4:2 | F4-4 F4-4 E4-3 E4-3 | D4-2 D4-2 C4-1:2 |', l: 'C3-5:4 | F3-2:2 E3-3:2 | D3-4:2 C3-5:2 | G3-1:2 C3-5:2 |' },
    { r: 'G4-5 G4-5 F4-4 F4-4 | E4-3 E4-3 D4-2:2 | G4-5 G4-5 F4-4 F4-4 | E4-3 E4-3 D4-2:2 |', l: 'E3-3:2 D3-4:2 | C3-5:2 G3-1:2 | E3-3:2 D3-4:2 | C3-5:2 G3-1:2 |' },
    { r: 'C4-1 C4-1 G4-4 G4-4 | A4-5 A4-5 G4-4:2 | F4-4 F4-4 E4-3 E4-3 | D4-2 D4-2 C4-1:2 |', l: 'C3-5:4 | F3-2:2 E3-3:2 | D3-4:2 C3-5:2 | G3-1:2 C3-5:2 |' }] },
  { id: 'jingle', t: 'Jingle Bells', by: 'James Pierpont', lv: 1, bpm: 120, m: 4, tip: 'Tasti ripetuti: lascia rimbalzare il dito, leggero.', p: [
    { r: 'E4-3 E4-3 E4-3:2 | E4-3 E4-3 E4-3:2 | E4-3 G4-5 C4-1:1.5 D4-2:.5 | E4-3:4 |', l: 'C3-5:4 | C3-5:4 | C3-5:4 | C3-5:2 G3-1:2 |' },
    { r: 'F4-4 F4-4 F4-4:1.5 F4-4:.5 | F4-4 E4-3 E4-3 E4-3:.5 E4-3:.5 | E4-3 D4-2 D4-2 E4-3 | D4-2:2 G4-5:2 |', l: 'F3-2:4 | C3-5:4 | D3-4:4 | G3-1:4 |' },
    { r: 'E4-3 E4-3 E4-3:2 | E4-3 E4-3 E4-3:2 | E4-3 G4-5 C4-1:1.5 D4-2:.5 | E4-3:4 |', l: 'C3-5:4 | C3-5:4 | C3-5:4 | C3-5:2 G3-1:2 |' },
    { r: 'F4-4 F4-4 F4-4:1.5 F4-4:.5 | F4-4 E4-3 E4-3 E4-3:.5 E4-3:.5 | G4-5 G4-5 F4-4 D4-2 | C4-1:4 |', l: 'F3-2:4 | C3-5:4 | G3-1:4 | C3-5:4 |' }] },
  { id: 'luna', t: 'Al chiaro della luna', by: 'Canto francese', lv: 1, bpm: 100, m: 4, tip: 'Nel secondo pezzetto la destra scende: mignolo sul Re.', p: [
    { r: 'C4-1 C4-1 C4-1 D4-2 | E4-3:2 D4-2:2 | C4-1 E4-3 D4-2 D4-2 | C4-1:4 |', l: 'C3-5:4 | C3-5:2 G3-1:2 | C3-5:2 G3-1:2 | C3-5:4 |' },
    { r: 'D4-5 D4-5 D4-5 D4-5 | A3-2:2 A3-2:2 | D4-5 C4-4 B3-3 A3-2 | G3-1:4 |', l: 'D3-4:4 | D3-4:4 | D3-4:4 | D3-4:4 |' },
    { r: 'C4-1 C4-1 C4-1 D4-2 | E4-3:2 D4-2:2 | C4-1 E4-3 D4-2 D4-2 | C4-1:4 |', l: 'C3-5:4 | C3-5:2 G3-1:2 | C3-5:2 G3-1:2 | C3-5:4 |' }] },
  { id: 'santi', t: 'Quando i santi marciano', by: 'Gospel americano', lv: 2, bpm: 126, m: 4, tip: 'Comincia con una pausa: conta uno, poi suona.', p: [
    { r: 'r C4-1 E4-3 F4-4 | G4-5:4 | r C4-1 E4-3 F4-4 | G4-5:4 |', l: 'r:4 | C3-5:2 G3-1:2 | r:4 | C3-5:2 G3-1:2 |' },
    { r: 'r C4-1 E4-3 F4-4 | G4-5:2 E4-3:2 | C4-1:2 E4-3:2 | D4-2:4 |', l: 'r:4 | C3-5:4 | C3-5:4 | G3-1:4 |' },
    { r: 'r E4-3 E4-3 D4-2 | C4-1:3 C4-1 | E4-3:2 G4-5:2 | G4-5 F4-4:3 |', l: 'C3-5:4 | C3-5:4 | E3-3:4 | F3-2:4 |' },
    { r: 'r:2 E4-3 F4-4 | G4-5:2 E4-3:2 | C4-1:2 D4-2:2 | C4-1:4 |', l: 'F3-2:4 | C3-5:4 | G3-1:4 | C3-5:4 |' }] },
  { id: 'fattoria', t: 'Nella vecchia fattoria', by: 'Canto popolare', lv: 2, bpm: 116, m: 4, tip: 'La destra parte dal Sol con il dito 3.', p: [
    { r: 'G4-3 G4-3 G4-3 D4-1 | E4-2 E4-2 D4-1:2 | B4-5 B4-5 A4-4 A4-4 | G4-3:3 D4-1 |', l: 'G3-1:4 | C3-5:2 G3-1:2 | G3-1:2 D3-4:2 | G3-1:4 |' },
    { r: 'G4-3 G4-3 G4-3 D4-1 | E4-2 E4-2 D4-1:2 | B4-5 B4-5 A4-4 A4-4 | G4-3:3 D4-1:.5 D4-1:.5 |', l: 'G3-1:4 | C3-5:2 G3-1:2 | G3-1:2 D3-4:2 | G3-1:4 |' },
    { r: 'G4-3 G4-3 G4-3 D4-1:.5 D4-1:.5 | G4-3 G4-3 G4-3:2 | G4-3:.5 G4-3:.5 G4-3 G4-3:.5 G4-3:.5 G4-3 | G4-3:.5 G4-3:.5 G4-3:.5 G4-3:.5 G4-3 G4-3 |', l: 'G3-1:4 | G3-1:4 | G3-1:4 | G3-1:4 |' },
    { r: 'G4-3 G4-3 G4-3 D4-1 | E4-2 E4-2 D4-1:2 | B4-5 B4-5 A4-4 A4-4 | G4-3:4 |', l: 'G3-1:4 | C3-5:2 G3-1:2 | G3-1:2 D3-4:2 | G3-1:4 |' }] },
  { id: 'auguri', t: 'Tanti auguri a te', by: 'Patty e Mildred Hill', lv: 2, bpm: 96, m: 3, tip: 'Tempo di tre: conta uno-due-tre come in un valzer.', p: [
    { r: 'r:2 G4-1:.5 G4-1:.5 | A4-2 G4-1 C5-4 | B4-3:2 G4-1:.5 G4-1:.5 | A4-2 G4-1 D5-5 | C5-4:2', l: 'r:3 | C3-5:3 | G3-1:3 | G3-1:3 | C3-5:2' },
    { r: 'G4-1:.5 G4-1:.5 | G5-5 E5-4 C5-3 | B4-2 A4-1 F5-5:.5 F5-5:.5 | E5-4 C5-2 D5-3 | C5-2:3 |', l: 'r | C3-5:3 | F3-2:3 | C3-5:2 G3-1 | C3-5:3 |' }] },
  { id: 'astro', t: 'Astro del ciel', by: 'Franz Xaver Gruber', lv: 2, bpm: 88, m: 3, tip: 'Piano e legato: un dito si alza solo quando il prossimo scende.', p: [
    { r: 'G4-3:1.5 A4-4:.5 G4-3 | E4-1:3 | G4-3:1.5 A4-4:.5 G4-3 | E4-1:3 |', l: 'C3-5:3 | C3-5:3 | C3-5:3 | C3-5:3 |' },
    { r: 'D5-5:2 D5-5 | B4-3:3 | C5-4:2 C5-4 | G4-1:3 |', l: 'G3-1:3 | G3-1:3 | C3-5:3 | C3-5:3 |' },
    { r: 'A4-3:2 A4-3 | C5-5:1.5 B4-4:.5 A4-3 | G4-2:1.5 A4-3:.5 G4-2 | E4-1:3 |', l: 'F3-2:3 | F3-2:3 | C3-5:3 | C3-5:3 |' },
    { r: 'A4-3:2 A4-3 | C5-5:1.5 B4-4:.5 A4-3 | G4-2:1.5 A4-3:.5 G4-2 | E4-1:3 |', l: 'F3-2:3 | F3-2:3 | C3-5:3 | C3-5:3 |' },
    { r: 'D5-3:2 D5-3 | F5-5:1.5 D5-3:.5 B4-1 | C5-2:3 | E5-4:3 |', l: 'G3-1:3 | G3-1:3 | C3-5:3 | C3-5:3 |' },
    { r: 'C5-5 G4-3 E4-1 | G4-5:1.5 F4-4:.5 D4-2 | C4-1:3 |', l: 'C3-5:3 | G3-1:3 | C3-5:3 |' }] },
  { id: 'carol', t: 'Carol of the Bells', by: 'Mykola Leontovych, semplificata', lv: 2, bpm: 138, m: 3, tip: 'Quattro note che girano sempre uguali, come campanelle. Tre dita bastano!', p: [
    { r: 'C5-3 B4-2:.5 C5-3:.5 A4-1 | C5-3 B4-2:.5 C5-3:.5 A4-1 | C5-3 B4-2:.5 C5-3:.5 A4-1 | C5-3 B4-2:.5 C5-3:.5 A4-1 |', l: 'A3-1:3 | G3-2:3 | F3-3:3 | E3-4:3 |' },
    { r: 'E5-5 D5-4:.5 E5-5:.5 C5-3 | E5-5 D5-4:.5 E5-5:.5 C5-3 | E5-5 D5-4:.5 E5-5:.5 C5-3 | E5-5 D5-4:.5 E5-5:.5 C5-3 |', l: 'A3-1:3 | G3-2:3 | F3-3:3 | E3-4:3 |' },
    { r: 'A5-5 A5-5:.5 G5-4:.5 F5-3 | E5-5 E5-5:.5 D5-4:.5 C5-3 | F5-5 F5-5:.5 E5-4:.5 D5-3 | E5-5 D5-4:.5 C5-3:.5 B4-2 |', l: 'F3-2:3 | C3-5:3 | D3-4:3 | E3-3:3 |' },
    { r: 'C5-3 B4-2:.5 C5-3:.5 A4-1 | C5-3 B4-2:.5 C5-3:.5 A4-1 | C5-3 B4-2:.5 C5-3:.5 A4-1 | C5-3 B4-2:.5 C5-3:.5 A4-1 |', l: 'A2-5 E3-2 A3-1 | A2-5 E3-2 A3-1 | A2-5 E3-2 A3-1 | A2-5 E3-2 A3-1 |' },
    { r: 'C5-3 B4-2:.5 C5-3:.5 A4-1 | C5-3 B4-2:.5 C5-3:.5 A4-1 | C5-3 B4-2:.5 C5-3:.5 A4-1 | A4-1:3 |', l: 'A3-1:3 | G3-2:3 | E3-4:3 | A3-1:3 |' }] },
  { id: 'ninna', t: 'Ninna nanna', by: 'Johannes Brahms', lv: 2, bpm: 80, m: 3, tip: 'Dolce e lenta, come se cullassi qualcuno.', p: [
    { r: 'r:2 E4-1:.5 E4-1:.5 | G4-3:2 E4-1:.5 E4-1:.5 | G4-3:2 E4-1:.5 G4-2:.5 | C5-5 B4-4:1.5 A4-3:.5 | A4-3 G4-2', l: 'r:3 | C3-5:3 | C3-5:3 | C3-5:3 | C3-5:2' },
    { r: 'D4-1:.5 E4-2:.5 | F4-3 D4-1 D4-1:.5 E4-2:.5 | F4-3:2 D4-1:.5 F4-2:.5 | B4-5:.5 A4-4:.5 G4-3 B4-4 | C5-5:3 |', l: 'r | G3-1:3 | G3-1:3 | G3-1:3 | C3-5:3 |' }] },
  { id: 'canone', t: 'Canone', by: 'Johann Pachelbel, semplificato', lv: 3, bpm: 76, m: 4, tip: 'La sinistra ripete sempre lo stesso giro: imparala per prima.', p: [
    { r: 'E5-4:2 D5-3:2 | C5-2:2 B4-1:2 | A4-3:2 G4-2:2 | A4-3:2 B4-4:2 |', l: 'C3-5:2 G3-2:2 | A3-1:2 E3-4:2 | F3-3:2 C3-5:2 | F3-2:2 G3-1:2 |' },
    { r: 'E5-5 C5-3 D5-4 B4-2 | C5-5 A4-3 B4-4 G4-2 | A4-5 F4-3 G4-4 E4-2 | A4-4 F4-2 B4-5 G4-3 |', l: 'C3-5:2 G3-2:2 | A3-1:2 E3-4:2 | F3-3:2 C3-5:2 | F3-2:2 G3-1:2 |' },
    { r: 'E5-4:2 D5-3:2 | C5-2:2 B4-1:2 | A4-3:2 G4-2:2 | A4-3:2 B4-4:2 | C5-5:4 |', l: 'C3-5:2 G3-2:2 | A3-1:2 E3-4:2 | F3-3:2 C3-5:2 | F3-2:2 G3-1:2 | C3-5:4 |' }] },
  { id: 'elisa', t: 'Per Elisa', by: 'Ludwig van Beethoven, inizio', lv: 3, bpm: 66, m: 3, tip: 'Le due mani si passano la melodia. Il tasto nero è il Re diesis.', p: [
    { r: 'E5-5:.5 D#5-4:.5 | E5-5:.5 D#5-4:.5 E5-5:.5 B4-2:.5 D5-4:.5 C5-3:.5 | A4-1 r:.5 C4-1:.5 E4-2:.5 A4-4:.5 | B4-5 r:.5 E4-1:.5 G#4-3:.5 B4-4:.5 | C5-5 r:.5 E4-1:.5 E5-5:.5 D#5-4:.5 |', l: 'r | r:3 | A2-5:.5 E3-2:.5 A3-1:.5 r:1.5 | E3-5:.5 G#3-3:.5 B3-1:.5 r:1.5 | A2-5:.5 E3-2:.5 A3-1:.5 r:1.5 |' },
    { r: 'E5-5:.5 D#5-4:.5 E5-5:.5 B4-2:.5 D5-4:.5 C5-3:.5 | A4-1 r:.5 C4-1:.5 E4-2:.5 A4-4:.5 | B4-5 r:.5 E4-1:.5 C5-3:.5 B4-2:.5 | A4-1 r:2 |', l: 'r:3 | A2-5:.5 E3-2:.5 A3-1:.5 r:1.5 | E3-5:.5 G#3-3:.5 B3-1:.5 r:1.5 | A2-5:.5 E3-2:.5 A3-1:.5 r:1.5 |' }] },
  { id: 'minuetto', t: 'Minuetto in Sol', by: 'Christian Petzold, semplificato', lv: 3, bpm: 100, m: 3, tip: 'Dal quaderno di Anna Magdalena Bach. Attenta al Fa diesis!', p: [
    { r: 'D5-5 G4-1:.5 A4-2:.5 B4-3:.5 C5-4:.5 | D5-5 G4-1 G4-1 | E5-5 C5-1:.5 D5-2:.5 E5-3:.5 F#5-4:.5 | G5-5 G4-1 G4-1 |', l: 'G3-3:3 | B3-1:3 | C4-1:3 | B3-2:3 |' },
    { r: 'C5-4 D5-5:.5 C5-4:.5 B4-3:.5 A4-2:.5 | B4-3 C5-4:.5 B4-3:.5 A4-2:.5 G4-1:.5 | F#4-2 G4-3:.5 A4-4:.5 B4-5:.5 G4-3:.5 | A4-4:3 |', l: 'A3-3:3 | G3-4:3 | D4-1 B3-2 G3-4 | D4-1 D3-5:2 |' },
    { r: 'D5-5 G4-1:.5 A4-2:.5 B4-3:.5 C5-4:.5 | D5-5 G4-1 G4-1 | E5-5 C5-1:.5 D5-2:.5 E5-3:.5 F#5-4:.5 | G5-5 G4-1 G4-1 |', l: 'G3-3:3 | B3-1:3 | C4-1:3 | B3-2:3 |' },
    { r: 'C5-4 D5-5:.5 C5-4:.5 B4-3:.5 A4-2:.5 | B4-3 C5-4:.5 B4-3:.5 A4-2:.5 G4-1:.5 | A4-2 B4-3:.5 A4-2:.5 G4-1:.5 F#4-2:.5 | G4-3:3 |', l: 'A3-3:3 | G3-4:3 | D3-5:3 | G3-2:3 |' }] },
  // Stile pop: brani originali scritti per l'app
  { id: 'giro', t: 'Il giro dei quattro accordi', by: 'Do, Sol, La minore, Fa', lv: 4, bpm: 84, m: 4, tip: 'Tantissime canzoni di oggi girano su questi quattro accordi. Imparali e potrai accompagnarle cantando.', p: [
    { r: 'C4+E4+G4-135:4 | B3+D4+G4-125:4 | A3+C4+E4-135:4 | A3+C4+F4-125:4 |', l: 'C3-1:4 | G2-4:4 | A2-3:4 | F2-5:4 |' },
    { r: 'C4+E4+G4-135 C4+E4+G4-135 C4+E4+G4-135 C4+E4+G4-135 | B3+D4+G4-125 B3+D4+G4-125 B3+D4+G4-125 B3+D4+G4-125 | A3+C4+E4-135 A3+C4+E4-135 A3+C4+E4-135 A3+C4+E4-135 | A3+C4+F4-125 A3+C4+F4-125 A3+C4+F4-125 A3+C4+F4-125 |', l: 'C3-1:4 | G2-4:4 | A2-3:4 | F2-5:4 |' },
    { r: 'C4-1:.5 E4-3:.5 G4-5:.5 E4-3:.5 C4-1:.5 E4-3:.5 G4-5:.5 E4-3:.5 | B3-1:.5 D4-2:.5 G4-5:.5 D4-2:.5 B3-1:.5 D4-2:.5 G4-5:.5 D4-2:.5 | A3-1:.5 C4-3:.5 E4-5:.5 C4-3:.5 A3-1:.5 C4-3:.5 E4-5:.5 C4-3:.5 | A3-1:.5 C4-2:.5 F4-5:.5 C4-2:.5 A3-1:.5 C4-2:.5 F4-5:.5 C4-2:.5 |', l: 'C3-1:2 C3-1:2 | G2-4:2 G2-4:2 | A2-3:2 A2-3:2 | F2-5:2 F2-5:2 |' }] },
  { id: 'luci', t: 'Luci in camera', by: 'Ballata pop, originale dell’app', lv: 4, bpm: 80, m: 4, tip: 'Cinque dita ferme a destra, il basso si muove a sinistra. Suonala come se la cantassi.', p: [
    { r: 'r E4-3:.5 E4-3:.5 G4-5 E4-3 | D4-2:1.5 D4-2:.5 D4-2:2 | r C4-1:.5 C4-1:.5 E4-3 C4-1 | C4-1:1.5 D4-2:.5 C4-1:2 |', l: 'C3-1:4 | G2-4:4 | A2-3:4 | F2-5:4 |' },
    { r: 'r E4-3:.5 F4-4:.5 G4-5 E4-3 | D4-2:1.5 E4-3:.5 D4-2:2 | r C4-1:.5 D4-2:.5 E4-3 G4-5 | F4-4:1.5 E4-3:.5 D4-2:2 |', l: 'C3-1:4 | G2-4:4 | A2-3:4 | F2-5:4 |' },
    { r: 'G4-5:1.5 E4-3:.5 G4-5 E4-3 | D4-2:1.5 E4-3:.5 D4-2:2 | C4-1:1.5 D4-2:.5 E4-3 G4-5 | F4-4 E4-3 D4-2:2 |', l: 'C3-1:2 C3-1:2 | G2-4:2 G2-4:2 | A2-3:2 A2-3:2 | F2-5:2 F2-5:2 |' },
    { r: 'G4-5:1.5 E4-3:.5 G4-5 E4-3 | D4-2:1.5 E4-3:.5 G4-5:2 | E4-3:1.5 D4-2:.5 C4-1 D4-2 | C4-1:4 |', l: 'C3-1:2 C3-1:2 | G2-4:2 G2-4:2 | F2-5:2 G2-4:2 | C3-1:4 |' }] },
  { id: 'salta', t: 'Salta con me', by: 'Pop ritmato, originale dell’app', lv: 4, bpm: 108, m: 4, tip: 'La destra parte dopo il battito: ascolta il basso e infilati subito dopo.', p: [
    { r: 'r:.5 E4-1:.5 E4-1:.5 G4-2:.5 A4-3 G4-2 | A4-3:1.5 G4-2:.5 E4-1:2 | r:.5 E4-1:.5 E4-1:.5 G4-2:.5 A4-3 G4-2 | C5-5:1.5 A4-3:.5 G4-2:2 |', l: 'A2-3:2 A2-3:2 | F2-5:2 F2-5:2 | C3-1:2 C3-1:2 | G2-4:2 G2-4:2 |' },
    { r: 'C5-5:.5 C5-5:.5 A4-3 G4-2 E4-1 | A4-3:.5 A4-3:.5 G4-2 E4-1:2 | C5-5:.5 C5-5:.5 A4-3 G4-2 E4-1 | G4-2:4 |', l: 'A2-3:2 A2-3:2 | F2-5:2 F2-5:2 | C3-1:2 C3-1:2 | G2-4:2 G2-4:2 |' }] },
];

// Tipi di scheda: info (guarda), learn (ti aspetta), tempo (a ritmo). ask: name | staff | ear = i tasti non si illuminano.
const RH5 = 'C4-1 D4-2 E4-3 F4-4 G4-5', LH5 = 'C3-5 D3-4 E3-3 F3-2 G3-1';
const STAGES = [
  { n: 'Do', t: 'La tastiera', song: 'martino', c: [
    { k: 'info', say: 'Siediti a metà tastiera, schiena dritta, spalle morbide. Le mani sono rotonde, come se tenessero una pallina.', r: 'C4-1:.5 D4-2:.5 E4-3:.5 F4-4:.5 G4-5:2' },
    { k: 'info', say: 'Guarda i tasti neri: sono a gruppi di due e di tre. Ti servono per orientarti, anche senza guardare i nomi.', r: 'C#4-2 D#4-3:2 F#4-2 G#4-3 A#4-4:2', noHand: 1, range: ['C4', 'B4'] },
    { k: 'info', say: 'Il Do è il tasto bianco subito a sinistra dei due neri. Il Do vicino al centro del pianoforte si chiama Do centrale.', r: 'C4-1:3', range: ['A3', 'C5'] },
    { k: 'learn', ask: 'name', pc: 1, say: 'Trova un Do. Poi un altro!', r: 'C4 C5 C4', range: ['C4', 'E5'] },
    { k: 'learn', say: 'Dal Do si sale di un tasto alla volta: Do, Re, Mi, Fa, Sol, La, Si. Poi si ricomincia. Suona le note che scendono.', r: 'C4-1 D4-2 E4-3 F4-4 G4-5' },
    { k: 'learn', ask: 'name', pc: 1, say: 'Ora senza luci. Leggi il nome e tocca il tasto.', r: 'C4 E4 D4 G4 F4 C4', range: ['C4', 'B4'] },
    { k: 'learn', ask: 'name', pc: 1, say: 'Aggiungiamo La e Si, gli ultimi due.', r: 'A4 B4 G4 A4 C4 B4', range: ['C4', 'B4'] }] },
  { n: 'Re', t: 'La mano destra', song: 'gioia', c: [
    { k: 'info', say: 'Ogni dito ha un numero. Pollice uno, indice due, medio tre, anulare quattro, mignolo cinque.', r: RH5 },
    { k: 'learn', say: 'Pollice sul Do centrale, e un dito per ogni tasto. Sali piano.', r: RH5 },
    { k: 'learn', say: 'Adesso scendi, dal mignolo al pollice.', r: 'G4-5 F4-4 E4-3 D4-2 C4-1:2' },
    { k: 'learn', say: 'Salti: un dito suona, quello vicino riposa.', r: 'C4-1 E4-3 G4-5 E4-3 | D4-2 F4-4 E4-3 C4-1' },
    { k: 'learn', say: 'Le dita quattro e cinque sono le più pigre. Alleniamole.', r: 'E4-3 F4-4 G4-5 F4-4 | G4-5 F4-4 G4-5 E4-3' },
    { k: 'learn', say: 'La tua prima melodia: è l’inizio dell’Inno alla gioia.', r: 'E4-3 E4-3 F4-4 G4-5 | G4-5 F4-4 E4-3 D4-2 | C4-1 C4-1 D4-2 E4-3 | D4-2:2 C4-1:2 |' }] },
  { n: 'Mi', t: 'Il ritmo', song: 'jingle', c: [
    { k: 'info', say: 'Le note durano tempi diversi. La semiminima vale un tempo: un passo.', r: 'C4-1 C4-1 C4-1 C4-1 |', noHand: 1 },
    { k: 'tempo', any: 1, say: 'Senti il battito e suona a tempo: uno, due, tre, quattro.', r: 'C4-1 C4-1 C4-1 C4-1 | C4-1 C4-1 C4-1 C4-1 |', bpm: 76 },
    { k: 'info', say: 'La minima è vuota dentro e vale due tempi. La semibreve non ha il gambo e ne vale quattro.', r: 'C4-1:2 C4-1:2 | C4-1:4 |', noHand: 1 },
    { k: 'tempo', any: 1, say: 'Tieni il tasto giù finché la nota non finisce.', r: 'C4-1:2 C4-1:2 | C4-1 C4-1 C4-1:2 | C4-1:4 |', bpm: 80 },
    { k: 'info', say: 'Le crome vanno il doppio più veloci: due in un solo tempo. Dì: ti-ti, ta.', r: 'C4-1:.5 C4-1:.5 C4-1 C4-1:.5 C4-1:.5 C4-1 |', noHand: 1 },
    { k: 'tempo', any: 1, say: 'Ta, ta, ti-ti, ta!', r: 'C4-1 C4-1 C4-1:.5 C4-1:.5 C4-1 | C4-1 C4-1 C4-1:.5 C4-1:.5 C4-1 |', bpm: 72 },
    { k: 'tempo', say: 'Ritmo e note insieme. Vai con calma.', r: 'C4-1 D4-2 E4-3:2 | E4-3 D4-2 C4-1:2 | C4-1:.5 D4-2:.5 E4-3 G4-5:2 | C4-1:4 |', bpm: 66 }] },
  { n: 'Fa', t: 'Leggere la chiave di violino', song: 'stellina', c: [
    { k: 'info', say: 'Il pentagramma ha cinque righe. Più la nota è in alto sul foglio, più è acuta e più sta a destra.', r: RH5 },
    { k: 'info', say: 'La chiave di violino gira intorno alla seconda riga: lì abita il Sol.', r: 'G4-5:3' },
    { k: 'info', say: 'Il Do centrale sta sotto, con la sua righetta che gli taglia la testa.', r: 'C4-1:3' },
    { k: 'learn', ask: 'staff', say: 'Che nota è? Suonala sulla tastiera.', r: 'C4 G4 C4 E4 G4', range: ['C4', 'G4'] },
    { k: 'learn', ask: 'staff', say: 'Una riga, uno spazio, una riga: le note si alternano.', r: 'D4 E4 F4 D4 G4 F4', range: ['C4', 'G4'] },
    { k: 'learn', ask: 'staff', say: 'Salgono fino al Do alto.', r: 'A4 B4 C5 G4 A4 E4 C5', range: ['C4', 'C5'] }] },
  { n: 'Sol', t: 'La mano sinistra', song: 'agnellino', c: [
    { k: 'info', say: 'La sinistra è uno specchio: anche qui il pollice è uno, ma sta a destra. Il mignolo, cinque, va sul Do basso.', l: LH5 },
    { k: 'learn', say: 'Mignolo sul Do. Sali un dito alla volta, senza fretta.', l: LH5 },
    { k: 'learn', say: 'E ora torna giù, dal pollice al mignolo.', l: 'G3-1 F3-2 E3-3 D3-4 C3-5:2' },
    { k: 'learn', say: 'Do e Sol: mignolo e pollice. Dondola la mano, è l’accompagnamento più usato.', l: 'C3-5 G3-1 C3-5 G3-1 | C3-5 G3-1 C3-5:2 |' },
    { k: 'learn', say: 'Salti per dita forti.', l: 'C3-5 E3-3 G3-1 E3-3 | D3-4 F3-2 E3-3 C3-5 |' },
    { k: 'learn', say: 'Quarto e quinto dito, i più difficili. Polso morbido!', l: 'C3-5 D3-4 C3-5 D3-4 | E3-3 D3-4 C3-5:2 |' },
    { k: 'learn', say: 'Una melodia tutta per la sinistra.', l: 'E3-3 D3-4 C3-5 D3-4 | E3-3 E3-3 E3-3:2 | D3-4 D3-4 E3-3 D3-4 | C3-5:4 |' },
    { k: 'tempo', say: 'La stessa, a tempo. Lentamente.', l: 'E3-3 D3-4 C3-5 D3-4 | E3-3 E3-3 E3-3:2 | D3-4 D3-4 E3-3 D3-4 | C3-5:4 |', bpm: 60 }] },
  { n: 'La', t: 'Leggere la chiave di basso', song: 'luna', c: [
    { k: 'info', say: 'La mano sinistra legge in chiave di basso. I due puntini stringono la quarta riga: lì abita il Fa.', l: 'F3-2:3' },
    { k: 'info', say: 'Il Do basso sta nel secondo spazio, contando dal basso. Da lì si sale come una scala.', l: LH5 },
    { k: 'learn', ask: 'staff', say: 'Leggi e suona con la sinistra.', l: 'C3 F3 C3 G3 F3', range: ['C3', 'G3'] },
    { k: 'learn', ask: 'staff', say: 'Tutte e cinque le note della posizione.', l: 'D3 E3 G3 D3 C3 F3 E3', range: ['C3', 'G3'] },
    { k: 'learn', ask: 'staff', say: 'Misto! Guarda bene in quale rigo è la nota.', r: 'C4 r G4 r E4 r', l: 'r C3 r G3 r E3', range: ['C3', 'G4'] }] },
  { n: 'Si', t: 'Due mani insieme', song: 'fattoria', c: [
    { k: 'info', say: 'Il trucco delle due mani: prima una, poi l’altra, poi insieme, lentissimo. L’app ti aspetta sempre.', r: 'C4-1:4 | G4-5:4', l: 'C3-5:4 | G3-1:4' },
    { k: 'learn', say: 'Botta e risposta: prima la sinistra, poi la destra.', r: 'r:2 C4-1 E4-3 | r:2 E4-3 G4-5 |', l: 'C3-5 E3-3 r:2 | E3-3 G3-1 r:2 |' },
    { k: 'learn', say: 'La sinistra tiene una nota lunga, la destra cammina sopra.', r: 'C4-1 D4-2 E4-3 F4-4 | G4-5 F4-4 E4-3 D4-2 | C4-1:4 |', l: 'C3-5:4 | G3-1:4 | C3-5:4 |' },
    { k: 'learn', say: 'A specchio: le due mani si allontanano con le stesse dita. È più facile di quello che sembra.', r: 'C4-1 D4-2 E4-3 F4-4 | G4-5 F4-4 E4-3 D4-2 | C4-1:4 |', l: 'G3-1 F3-2 E3-3 D3-4 | C3-5 D3-4 E3-3 F3-2 | G3-1:4 |' },
    { k: 'learn', say: 'Nella stessa direzione: qui le dita sono diverse, vai piano.', r: 'C4-1 D4-2 E4-3 F4-4 | G4-5:4 |', l: 'C3-5 D3-4 E3-3 F3-2 | G3-1:4 |' },
    { k: 'learn', say: 'La sinistra dondola mentre la destra canta.', r: 'E4-3:2 G4-5:2 | F4-4:2 D4-2:2 | E4-3:2 D4-2:2 | C4-1:4 |', l: 'C3-5 G3-1 C3-5 G3-1 | D3-4 G3-1 D3-4 G3-1 | C3-5 G3-1 C3-5 G3-1 | C3-5:4 |' },
    { k: 'tempo', say: 'Prova a tempo, tutte e due le mani.', r: 'C4-1 D4-2 E4-3 F4-4 | G4-5 F4-4 E4-3 D4-2 | C4-1:4 |', l: 'C3-5:4 | G3-1:4 | C3-5:4 |', bpm: 56 }] },
  { n: 'Do', t: 'Passaggi e accordi', song: 'canone', c: [
    { k: 'info', say: 'Cinque dita non bastano per otto note. Allora il pollice passa sotto la mano, come sotto un ponte.', r: 'C4-1 D4-2 E4-3 F4-1:2' },
    { k: 'learn', say: 'Solo il passaggio: Mi con il tre, poi il pollice scivola sotto e prende il Fa.', r: 'D4-2 E4-3 F4-1 E4-3 | D4-2 E4-3 F4-1:2 |' },
    { k: 'learn', say: 'La scala di Do con la destra. Uno due tre, passa, uno due tre quattro cinque.', r: 'C4-1 D4-2 E4-3 F4-1 G4-2 A4-3 B4-4 C5-5:2' },
    { k: 'learn', say: 'In discesa è il terzo dito che scavalca il pollice.', r: 'C5-5 B4-4 A4-3 G4-2 F4-1 E4-3 D4-2 C4-1:2' },
    { k: 'learn', say: 'La scala con la sinistra: qui prima scavalca il terzo dito, sul La.', l: 'C3-5 D3-4 E3-3 F3-2 G3-1 A3-3 B3-2 C4-1:2' },
    { k: 'learn', say: 'E torna giù: il pollice passa sotto e prende il Sol.', l: 'C4-1 B3-2 A3-3 G3-1 F3-2 E3-3 D3-4 C3-5:2' },
    { k: 'info', say: 'Un accordo sono tre note insieme. Do, Mi, Sol: accordo di Do maggiore.', r: 'C4+E4+G4-135:3' },
    { k: 'learn', say: 'Prima spezzato, poi tutto insieme.', r: 'C4-1 E4-3 G4-5 | C4+E4+G4-135:3 |', m: 3 },
    { k: 'learn', say: 'Tre accordi per accompagnare mille canzoni: Do, Fa e Sol, con la sinistra.', l: 'C3+E3+G3-531:2 C3+F3+A3-521:2 | B2+D3+G3-531:2 C3+E3+G3-531:2 |' },
    { k: 'learn', say: 'Gran finale: melodia a destra, accordi a sinistra.', r: 'E4-3 E4-3 F4-4 G4-5 | G4-5 F4-4 E4-3 D4-2 | C4-1:4 |', l: 'C3+E3+G3-531:4 | B2+D3+G3-531:4 | C3+E3+G3-531:4 |' }] },
];
// I tasti neri del percorso: giochi, con note nuove ogni volta.
const GAMES = [
  { id: 'g-trova', t: 'Trova il tasto', d: 'Leggi il nome, tocca la nota' },
  { id: 'g-leggi', t: 'Leggi la nota', d: 'Dal pentagramma alla tastiera' },
  { id: 'g-ritmo', t: 'Batti il ritmo', d: 'A tempo con il metronomo' },
  { id: 'g-orecchio', t: 'Orecchio fino', d: 'Ascolta e ripeti' },
  { id: 'g-gemelle', t: 'Mani gemelle', d: 'Destra e sinistra insieme' },
];
const pick = a => a[Math.floor(Math.random() * a.length)];
const seq = (n, pool) => { const o = []; while (o.length < n) { const x = pick(pool); if (x !== o[o.length - 1]) o.push(x); } return o; };
function gameCards(id) {
  const w = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'];
  if (id === 'g-trova') return [{ k: 'learn', ask: 'name', pc: 1, say: 'Dieci note da trovare. Dopo due errori ti aiuto io.', r: seq(10, w).join(' '), range: ['C4', 'B4'] }];
  if (id === 'g-leggi') {
    const r = [], l = [];
    for (let i = 0; i < 10; i++) { if (Math.random() < .5) { r.push(pick([...w, 'C5'])); l.push('r'); } else { l.push(pick(['C3', 'D3', 'E3', 'F3', 'G3'])); r.push('r'); } }
    return [{ k: 'learn', ask: 'staff', say: 'Dieci note, in chiave di violino e di basso.', r: r.join(' '), l: l.join(' '), range: ['C3', 'C5'] }];
  }
  if (id === 'g-ritmo') {
    const b = ['C4-1 C4-1 C4-1 C4-1', 'C4-1:2 C4-1 C4-1', 'C4-1 C4-1 C4-1:2', 'C4-1:.5 C4-1:.5 C4-1 C4-1 C4-1', 'C4-1 C4-1 C4-1:.5 C4-1:.5 C4-1', 'C4-1 r C4-1 C4-1', 'C4-1:2 C4-1:2'];
    return [{ k: 'tempo', any: 1, say: 'Quattro battute a sorpresa. Suona il Do a tempo.', r: [0, 1, 2, 3].map(() => pick(b)).join(' | ') + ' |', bpm: 80 }];
  }
  if (id === 'g-orecchio') return [2, 3, 3, 4, 5].map(n => ({ k: 'learn', ask: 'ear', say: 'Ascolta bene. La prima nota è illuminata, le altre trovale tu.', r: ['C4', ...seq(n - 1, ['D4', 'E4', 'F4', 'G4'])].join(' '), range: ['C4', 'G4'] }));
  const R = ['C4-1', 'D4-2', 'E4-3', 'F4-4', 'G4-5'], L = ['G3-1', 'F3-2', 'E3-3', 'D3-4', 'C3-5'], P = ['C3-5', 'D3-4', 'E3-3', 'F3-2', 'G3-1'];
  const mk = T => { const i = seq(8, [0, 1, 2, 3, 4]); return { r: i.map(x => R[x]).join(' '), l: i.map(x => T[x]).join(' ') }; };
  return [{ k: 'learn', say: 'A specchio: le stesse dita, insieme.', ...mk(L) }, { k: 'learn', say: 'In parallelo: stesse note, dita diverse!', ...mk(P) }];
}

// Riconosce l'altezza di una nota sola (YIN). Restituisce {hz, clear} oppure null.
function pitch(buf, rate) {
  const step = 2, n = buf.length >> 1, sr = rate / step, W = n >> 1, max = Math.min(W - 1, Math.floor(sr / 95)), min = Math.floor(sr / 1100);
  const d = new Float32Array(max + 2); let sum = 0, best = -1;
  for (let t = 1; t <= max + 1; t++) {
    let s = 0; for (let i = 0; i < W; i++) { const x = buf[i * step] - buf[(i + t) * step]; s += x * x; }
    sum += s; d[t] = sum ? s * t / sum : 1;
  }
  for (let t = min; t <= max; t++) if (d[t] < .15) { while (t < max && d[t + 1] < d[t]) t++; best = t; break; }
  if (best < 0) return null;
  const a = d[best - 1], b = d[best], c = d[best + 1], q = a + c - 2 * b;
  return { hz: sr / (best + (q ? (a - c) / (2 * q) : 0)), clear: 1 - b };
}
const hzToMidi = hz => 69 + 12 * Math.log2(hz / 440);

// Campione di pianoforte calcolato: armoniche che si spengono a velocità diverse, più il colpo del martelletto.
function pianoWave(m, rate) {
  const f = 440 * 2 ** ((m - 69) / 12), n = Math.floor(rate * 2.6), o = new Float32Array(n), amps = [1, .55, .32, .2, .12, .08, .05, .03];
  amps.forEach((a, i) => {
    const k = i + 1, fk = f * k * Math.sqrt(1 + .0004 * k * k); if (fk > rate * .45) return;
    const w = 2 * Math.PI * fk / rate, dec = (1.1 + .55 * i) * (f / 262) ** .5 / rate;
    for (let j = 0; j < n; j++) o[j] += a * Math.sin(w * j) * Math.exp(-dec * j);
  });
  for (let j = 0; j < n; j++) o[j] = .3 * Math.min(1, j / (rate * .003)) * Math.min(1, (n - j) / (rate * .1)) * (o[j] + (j < rate * .02 ? (Math.random() - .5) * .25 * (1 - j / (rate * .02)) : 0));
  return o;
}
/* ---------- canzoni da file MIDI ---------- */
function readMidi(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf); let p = 0; const str = n => { let s = ''; while (n--) s += String.fromCharCode(u[p++]); return s; }, u32 = () => (p += 4, v.getUint32(p - 4)), u16 = () => (p += 2, v.getUint16(p - 2)), vl = () => { let n = 0, b; do { b = u[p++]; n = n * 128 + (b & 127); } while (b & 128); return n; };
  if (u.length < 14 || str(4) !== 'MThd') throw Error('non è un file MIDI');
  const hl = u32(); u16(); const nt = u16(), div = u16(); p = 8 + hl; if (!div || div & 0x8000) throw Error('formato non supportato');
  const tr = {}; let bpm = 0, m = 0;
  for (let k = 0; k < nt && p + 8 <= u.length; k++) {
    const id = str(4), end = u32() + p; if (id !== 'MTrk') { p = end; continue; }
    let t = 0, st = 0, name = ''; const open = {};
    while (p < end && p < u.length) {
      t += vl(); if (u[p] & 128) st = u[p++];
      if (st === 255) { const ty = u[p++], n = vl(), q = p; if (ty === 3) name = new TextDecoder().decode(u.subarray(q, q + n)); if (ty === 81 && !bpm) bpm = 6e7 / (u[q] * 65536 + u[q + 1] * 256 + u[q + 2]); if (ty === 88 && !m) m = u[q] * 4 / 2 ** u[q + 1]; p = q + n; st = 0; if (ty === 47) break; continue; }
      if (st === 240 || st === 247) { p += vl(); st = 0; continue; }
      const c = st & 15, o = st >> 4, a = u[p++], b = o === 12 || o === 13 ? 0 : u[p++], key = c + '/' + a;
      if (o === 9 && b) (open[key] = open[key] || []).push(t);
      else if ((o === 8 || o === 9) && open[key] && open[key].length && c !== 9) { const s = open[key].shift(), x = tr[k + '/' + c] = tr[k + '/' + c] || { name, n: [] }; x.name = name || x.name; x.n.push({ t: s / div, d: Math.max(.05, (t - s) / div), m: a }); }
    }
    p = end;
  }
  const tracks = Object.values(tr).filter(x => x.n.length > 3).map((x, i) => ({ name: x.name.replace(/[^\p{L}\p{N} .,'’()-]/gu, '').trim().slice(0, 30) || 'Traccia ' + (i + 1), n: x.n.sort((a, b) => a.t - b.t || b.m - a.m), avg: x.n.reduce((s, q) => s + q.m, 0) / x.n.length }));
  if (!tracks.length) throw Error('non contiene note');
  return { bpm: Math.round(Math.min(140, Math.max(50, bpm || 100))), m: m || 4, tracks };
}
function guessMelody(T) { let b = 0, bs = -1e9; T.forEach((x, i) => { const on = new Set(x.n.map(q => Math.round(q.t * 8))).size, mono = on / x.n.length; const s = (/vo[cx]|voice|melod|lead|sing|canto|right|destra/i.test(x.name) ? 50 : 0) + mono * 20 + Math.min(20, on / 10) - Math.abs(x.avg - 72) * 1.2; if (s > bs) { bs = s; b = i; } }); return b; }
// Diteggiatura automatica: sceglie le dita che spostano meno la mano.
function fingers(ns, h) {
  const W = m => Math.floor(m / 12) * 7 + [0, .5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6][m % 12], dir = h === 'r' ? 1 : -1, back = []; let c = [0, .3, .2, .1, .4, .5];
  ns.forEach((n, i) => {
    const nc = [0], bk = [0], a = ns[i - 1], bl = [1, 3, 6, 8, 10].includes(n.m % 12);
    for (let f = 1; f <= 5; f++) {
      const own = (bl && f === 1 ? 1.5 : 0) + (f === 4 ? .15 : 0); if (!a) { nc[f] = c[f] + own; continue; }
      let best = 1e9; const dw = (W(n.m) - W(a.m)) * dir, gap = n.t - a.t - a.d > .4 || n.t - a.t >= 2 ? .4 : 1;
      for (let e = 1; e <= 5; e++) { const df = f - e; let k; if (!dw) k = df ? 1.5 : 0; else if (!df) k = 5; else if (dw * df > 0) k = Math.max(0, Math.abs(dw - df) - .5) * 1.1; else k = (dw > 0 && f === 1) || (dw < 0 && e === 1) ? 1.8 + Math.abs(dw) * .7 : 9; const z = c[e] + k * gap + own; if (z < best) { best = z; bk[f] = e; } } nc[f] = best;
    } back.push(bk); c = nc;
  });
  let f = 1; for (let i = 2; i <= 5; i++) if (c[i] < c[f]) f = i; for (let i = ns.length - 1; i >= 0; i--) { ns[i].f = f; f = back[i][f]; } return ns;
}
// Semplifica: una nota per mano, ritmo arrotondato, a pezzetti di quattro battute.
function songFromMidi(M, mel, left, easy, title) {
  const g = easy ? .5 : .25, q = x => Math.round(x / g) * g, m = M.m, all = M.tracks.flatMap(t => t.n);
  let sh = 0; if (easy) { let b = 1e9; for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6]) { const z = all.reduce((s, n) => s + ([1, 3, 6, 8, 10].includes((n.m + k + 120) % 12) ? Math.min(2, n.d) : 0), 0) + Math.abs(k) * .01; if (z < b) { b = z; sh = k; } } }
  const line = (src, hi) => { const o = new Map(); for (const n of src) { const t = q(n.t), a = o.get(t); if (!a || (hi ? n.m > a.m : n.m < a.m)) o.set(t, { t, d: Math.max(g, q(n.d)), m: n.m + sh }); } return [...o.values()].sort((a, b) => a.t - b.t); };
  let r = line(M.tracks[mel].n, true); const t0 = Math.floor(r[0].t / m) * m, end = Math.min(r[r.length - 1].t + .01, t0 + 48 * m);
  r = r.filter(n => n.t < end); const med = r.map(n => n.m).sort((a, b) => a - b)[r.length >> 1], oc = Math.round((70 - med) / 12) * 12; r.forEach(n => { n.m += oc; while (n.m < 60) n.m += 12; while (n.m > 84) n.m -= 12; });
  let l = [];
  if (left < 0) { const w = m >= 4 ? m / 2 : m; for (let t = t0; t < end; t += w) { const s = all.filter(n => n.t < t + w * .5 && n.t + n.d > t + .1 && n.t > t - m); if (s.length) l.push({ t, d: w, m: Math.min(...s.map(n => n.m)) + sh }); } } else l = line(M.tracks[left].n.filter(n => n.t >= t0 - .1 && n.t < end), false);
  l.forEach(n => n.m = 48 + (n.m % 12 + 12) % 12); if (easy && left < 0) l = l.filter((n, i) => { const a = l[i - 1]; if (a && a.m === n.m && a.t % m === (t0 % m) && a.d < m && n.t === a.t + a.d) { a.d += n.d; n.x = 1; } return !n.x; });
  for (const x of [r, l]) { x.forEach(n => n.t -= t0); x.forEach((n, i) => { if (x[i + 1]) n.d = Math.min(n.d, x[i + 1].t - n.t); n.d = Math.min(n.d, 4); }); } fingers(r, 'r'); fingers(l, 'l');
  const N = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], P = m * 4, str = (x, a) => { let t = a, o = []; const rest = d => d > .001 && o.push('r:' + +d.toFixed(3)); for (const n of x) if (n.t >= a - .001 && n.t < a + P - .001) { rest(n.t - t); const d = Math.min(n.d, a + P - n.t); o.push(N[n.m % 12] + (Math.floor(n.m / 12) - 1) + '-' + n.f + ':' + +d.toFixed(3)); t = n.t + d; } rest(a + P - t); return o.join(' '); };
  const p = []; for (let a = 0; a < end - t0; a += P) { const k = { r: str(r, a), l: str(l, a) }; if (/[A-G]/.test(k.r)) p.push(k); }
  return { id: 'm' + Date.now().toString(36), t: cleanTitle(title), by: 'Dal tuo file MIDI' + (easy ? ', facilitata' : ''), lv: 5, bpm: M.bpm, m, grid: 1, tip: 'Prima ascoltala tutta, poi un pezzetto alla volta.', p };
}
const cleanTitle = t => String(t || '').replace(/[<>&"'`]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) || 'La mia canzone';
function validSong(s) { try { if (!/^m[a-z0-9]+$/.test(s.id) || !s.p.length) return null; const o = { id: s.id, t: cleanTitle(s.t), by: cleanTitle(s.by), lv: 5, bpm: +s.bpm || 90, m: +s.m || 4, grid: 1, tip: cleanTitle(s.tip), p: s.p.map(p => ({ r: String(p.r), l: String(p.l) })) }; o.tip = 'Prima ascoltala tutta, poi un pezzetto alla volta.'; o.p.forEach(p => { parse(p.r, 'r'); parse(p.l, 'l'); }); return o; } catch (e) { return null; } }
if (typeof module !== 'undefined') module.exports = { SONGS, STAGES, GAMES, gameCards, parse, midi, pitch, hzToMidi, pianoWave, readMidi, songFromMidi, guessMelody, validSong };
