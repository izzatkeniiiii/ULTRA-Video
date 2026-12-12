// Synthesizes public/final.wav: a clean 120 BPM beat with a hit on every cut.
// SHOTS must match the shot lengths in src/final/UltraFinal.tsx.
import { writeFileSync, mkdirSync } from "node:fs";

const SR = 48000;
const SHOTS = [3, 5, 5, 5, 5, 5, 6, 5, 7, 5, 5, 4];
const BEAT = 0.5;
const GAIN = Number(process.argv[2] ?? 1);
const total = SHOTS.reduce((a, b) => a + b, 0);
const N = total * SR;
const L = new Float32Array(N), R = new Float32Array(N);

let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const sin = (f, t) => Math.sin(2 * Math.PI * f * t);

const add = (at, dur, fn, pan = 0) => {
  const start = Math.max(0, Math.round(at * SR));
  for (let i = 0; i < dur * SR && start + i < N; i++) {
    const v = fn(i / SR);
    L[start + i] += v * (1 - pan);
    R[start + i] += v * (1 + pan);
  }
};

const kick = (t) => Math.sin(2 * Math.PI * (48 * t + 5 * (1 - Math.exp(-t * 18)))) * Math.exp(-t * 9) * 0.55;
const clap = (t) => rand() * Math.exp(-t * 28) * 0.16;
let prev = 0;
const hat = (t) => { const n = rand(); const v = (n - prev) * Math.exp(-t * 70) * 0.05; prev = n; return v; };
const pluck = (f) => (t) => (sin(f, t) + 0.3 * sin(f * 2, t)) * Math.exp(-t * 9) * 0.11;

const roots = [110, 87.31, 130.81, 98]; // A F C G, one per bar
const arp = [4, 6, 8, 6, 5, 6, 8, 12];
const beats = total / BEAT;
for (let b = 0; b < beats; b++) {
  const t = b * BEAT;
  const root = roots[Math.floor(b / 4) % 4];
  const intro = t < 3, outro = t >= total - 4;
  if (!intro && !outro) {
    add(t, 0.35, kick);
    if (b % 2 === 1) add(t, 0.2, clap);
    add(t + BEAT / 2, 0.08, hat, 0.3);
    add(t, BEAT, (s) => sin(root / 2, s) * Math.min(1, s * 40) * Math.exp(-s * 4) * 0.2);
  }
  if (!outro) {
    add(t, 0.4, pluck(root * arp[(b * 2) % 8]), -0.25);
    add(t + BEAT / 2, 0.4, pluck(root * arp[(b * 2 + 1) % 8]), 0.25);
  }
}

let at = 0;
for (const len of SHOTS) {
  add(at, 0.9, (t) => kick(t) + sin(55, t) * Math.exp(-t * 4) * 0.2);
  if (at > 0) {
    let lp = 0;
    add(at - 0.3, 0.3, (t) => { lp += (rand() - lp) * (0.02 + t); return lp * (t / 0.3) ** 2 * 0.4; });
  }
  at += len;
}
// Closing chord.
add(total - 4, 4, (t) => [220, 277.18, 329.63, 440].reduce((a, f) => a + sin(f, t), 0) * Math.min(1, t * 8) * Math.min(1, (4 - t) * 3) * Math.exp(-t * 0.8) * 0.07);

const data = Buffer.alloc(44 + N * 4);
data.write("RIFF", 0); data.writeUInt32LE(36 + N * 4, 4); data.write("WAVEfmt ", 8);
data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22);
data.writeUInt32LE(SR, 24); data.writeUInt32LE(SR * 4, 28); data.writeUInt16LE(4, 32);
data.writeUInt16LE(16, 34); data.write("data", 36); data.writeUInt32LE(N * 4, 40);
const clip = (v) => Math.max(-0.89, Math.min(0.89, v * GAIN));
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.round(clip(L[i]) * 32767), 44 + i * 4);
  data.writeInt16LE(Math.round(clip(R[i]) * 32767), 46 + i * 4);
}
mkdirSync("public", { recursive: true });
writeFileSync("public/final.wav", data);
console.log("wrote public/final.wav", total, "s, gain", GAIN);
