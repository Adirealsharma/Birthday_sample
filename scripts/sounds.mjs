// Original mono PCM cues. Rebuild with node scripts/sounds.mjs.
import { mkdirSync, writeFileSync } from "node:fs";
const rate = 24000,
  sin = (t) => Math.sin(2 * Math.PI * t);
let seed = 72;
function noise() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}
function render(path, seconds, compose) {
  const data = new Float32Array(Math.round(seconds * rate));
  function add(start, length, voice) {
    for (let i = 0; i < length * rate; i++) {
      const t = i / rate;
      data[(Math.round(start * rate) + i) % data.length] +=
        voice(t) * Math.min(1, t * 650, (length - t) * 80);
    }
  }
  function bell(start, midi, level = 1, length = 1.6) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    add(
      start,
      length,
      (t) =>
        level *
        Math.exp((-5 * t) / length) *
        Math.min(t * 65, 1) *
        (sin(f * t) +
          0.22 * sin(f * 2.002 * t) +
          0.09 * sin(f * 3 * t) * Math.exp(-8 * t)),
    );
  }
  compose(add, bell);
  const out = Buffer.alloc(44 + data.length * 2);
  out.write("RIFF");
  out.writeUInt32LE(out.length - 8, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(rate, 24);
  out.writeUInt32LE(rate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(data.length * 2, 40);
  const peak = data.reduce((a, v) => Math.max(a, Math.abs(v)), 0.001);
  data.forEach((v, i) =>
    out.writeInt16LE(Math.round((28000 * v) / peak), 44 + i * 2),
  );
  writeFileSync("public/" + path + ".wav", out);
}
for (const dir of ["music", "sfx"])
  mkdirSync("public/" + dir, { recursive: true });
render("music/keepsake", 24, (_, bell) => {
  const chords = [
    [48, 55, 64, 71],
    [45, 52, 60, 67],
    [41, 48, 57, 64],
    [43, 50, 59, 62],
  ];
  const tune = [
    [76, 79, 83],
    [81, 79],
    [76, 72, 69],
    [71, 74],
    [79, 76, 74],
    [72, 76],
    [77, 76, 72],
    [74, 71],
  ];
  tune.forEach((notes, i) => {
    chords[i % 4].forEach((n, j) =>
      bell(i * 3 + j * 0.38, n, j === 0 ? 0.67 : 0.36, 3.5),
    );
    notes.forEach((n, j) => bell(i * 3 + [0.06, 1.51, 2.26][j], n, 0.55, 2.5));
  });
});
render("sfx/knock", 0.8, (add) =>
  [0, 0.22, 0.49].forEach((s, i) =>
    add(
      s,
      0.25,
      (t) =>
        Math.exp(-32 * t) *
        (sin((176 + i * 6) * t) +
          0.5 * sin(433 * t) +
          0.3 * noise() * Math.exp(-86 * t)),
    ),
  ),
);
render("sfx/paper", 0.95, (add) =>
  [0, 0.135, 0.37, 0.55].forEach((s) => {
    let prev = 0;
    add(s, 0.36, (t) => {
      const n = noise();
      const v = n - prev;
      prev = n;
      return v * sin(t / 0.72) ** 2 * (1 + 0.2 * sin(39 * t));
    });
  }),
);
render("sfx/blow", 1.1, (add) => {
  let a = 0,
    b = 0;
  add(0, 1, (t) => {
    a += 0.2 * (noise() - a);
    b += 0.24 * (a - b);
    return b * sin(t / 2) ** 2 * (1.1 - t);
  });
});
render("sfx/pop", 0.2, (add) =>
  add(0, 0.2, (t) => sin(340 * t + 2100 * t * t) * Math.exp(-21 * t)),
);
render("sfx/squeak", 0.24, (add) =>
  add(
    0,
    0.22,
    (t) => sin(510 * t + 2150 * t * t - 6500 * t ** 3) * sin(t / 0.44) ** 2,
  ),
);
for (const [name, notes, step] of [
  ["reveal", [60, 67, 72, 76, 79, 83, 84], 0.128],
  ["gift", [76, 81, 88, 93], 0.09],
  ["hug", [55, 62, 67, 71, 74], 0.16],
])
  render("sfx/" + name, 2.6, (_, bell) =>
    notes.forEach((n, i) => bell(i * step, n, 1 - i * 0.065, 1.8)),
  );
