// Gera efeitos sonoros originais (WAV 16-bit mono) por síntese simples.
// Uso: npm run gen:sounds
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');
mkdirSync(OUT, { recursive: true });

/** Uma nota com envelope ADSR curto e um leve harmônico para soar "macia". */
function note(freq, dur, { vol = 0.5, attack = 0.005, release = 0.12, type = 'sine', bend = 0 } = {}) {
  const n = Math.floor(dur * RATE);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const f = freq * (1 + bend * (t / dur));
    phase += (2 * Math.PI * f) / RATE;
    let s;
    if (type === 'square') s = Math.sign(Math.sin(phase)) * 0.35 + Math.sin(phase) * 0.4;
    else if (type === 'tri') s = (2 / Math.PI) * Math.asin(Math.sin(phase));
    else s = Math.sin(phase) * 0.8 + Math.sin(phase * 2) * 0.15 + Math.sin(phase * 3) * 0.05;
    const env = Math.min(1, t / attack) * Math.min(1, (dur - t) / release);
    out[i] = s * env * vol;
  }
  return out;
}

function sequence(parts) {
  const total = Math.max(...parts.map(([start, buf]) => Math.floor(start * RATE) + buf.length));
  const mix = new Float32Array(total);
  for (const [start, buf] of parts) {
    const off = Math.floor(start * RATE);
    for (let i = 0; i < buf.length; i++) mix[off + i] += buf[i];
  }
  return mix;
}

function writeWav(name, samples) {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(v * 32767), i * 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  writeFileSync(join(OUT, name), Buffer.concat([h, data]));
  console.log('✓', name);
}

// Notas (Hz)
const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, A4 = 440, F4 = 349.23, D5 = 587.33;

writeWav('correct.wav', sequence([[0, note(E5, 0.12, { vol: 0.45 })], [0.09, note(C6, 0.28, { vol: 0.45, release: 0.2 })]]));
writeWav('wrong.wav', sequence([[0, note(A4, 0.14, { vol: 0.35, type: 'tri' })], [0.12, note(F4, 0.3, { vol: 0.35, type: 'tri', bend: -0.06 })]]));
writeWav('tap.wav', note(880, 0.05, { vol: 0.25, attack: 0.002, release: 0.04, type: 'tri' }));
writeWav('mic-start.wav', sequence([[0, note(G5, 0.08, { vol: 0.3 })], [0.07, note(C6, 0.12, { vol: 0.3 })]]));
writeWav('mic-stop.wav', sequence([[0, note(C6, 0.08, { vol: 0.3 })], [0.07, note(G5, 0.12, { vol: 0.3 })]]));
writeWav('complete.wav', sequence([
  [0, note(C5, 0.16, { vol: 0.4 })], [0.12, note(E5, 0.16, { vol: 0.4 })],
  [0.24, note(G5, 0.16, { vol: 0.4 })], [0.36, note(C6, 0.55, { vol: 0.45, release: 0.4 })],
  [0.36, note(E5, 0.55, { vol: 0.2, release: 0.4 })],
]));
writeWav('unlock.wav', sequence([[0, note(D5, 0.1, { vol: 0.35 })], [0.08, note(G5, 0.1, { vol: 0.35 })], [0.16, note(D5 * 2, 0.35, { vol: 0.35, release: 0.25 })]]));
