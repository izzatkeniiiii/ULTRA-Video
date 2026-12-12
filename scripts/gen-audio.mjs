// Synthesizes public/townhall.wav: soft pad, a whoosh per card, a thump per scene.
// Scene lengths must match src/townhall/content.ts.
import { writeFileSync, mkdirSync } from "node:fs";

const SR = 48000;
const SCENES = [{ s: 17, n: 3 }, { s: 13, n: 3 }, { s: 17, n: 3 }, { s: 13, n: 2 }];
const LEAD = 1.2, TAIL = 0.4;
const GAIN = Number(process.argv[2] ?? 1.9);
const total = SCENES.reduce((a, x) => a + x.s, 0);
const N = total * SR;
const L = new Float32Array(N), R = new Float32Array(N);

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

const add = (at, dur, fn) => {
  const start = Math.max(0, Math.round(at * SR));
  for (let i = 0; i < dur * SR && start + i < N; i++) {
    const [l, r] = fn(i / SR);
    L[start + i] += l;
    R[start + i] += r;
  }
};

const chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66], [261.63, 329.63, 392]];
const tone = (f, t) => Math.sin(2 * Math.PI * f * t);

let at = 0;
SCENES.forEach((scene, k) => {
  add(at, scene.s, (t) => {
    const env = Math.min(1, t / 1.5, (scene.s - t) / 1.5);
    let l = 0, r = 0;
    for (const f of chords[k]) {
      l += tone(f * 0.998, t) + 0.5 * tone(f / 2, t);
      r += tone(f * 1.002, t) + 0.5 * tone(f / 2, t);
    }
    return [l * env * 0.05, r * env * 0.05];
  });
  add(at, 0.6, (t) => {
    const v = Math.sin(2 * Math.PI * (55 * t + 6 * (1 - Math.exp(-t * 12)))) * Math.exp(-t * 7) * 0.5;
    return [v, v];
  });
  for (let i = 0; i < scene.n; i++) {
    const cue = at + LEAD + (i * (scene.s - LEAD - TAIL)) / scene.n - 0.1;
    let lp = 0;
    add(cue, 0.45, (t) => {
      lp += (rand() - lp) * (0.03 + 0.25 * (t / 0.45));
      const v = lp * Math.sin((Math.PI * t) / 0.45) ** 2 * 0.5;
      return [v, v];
    });
  }
  at += scene.s;
});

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
writeFileSync("public/townhall.wav", data);
console.log("wrote public/townhall.wav", total, "s, gain", GAIN);
