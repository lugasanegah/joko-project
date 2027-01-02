// Atlas importer. Run in the project root with pngjs available on NODE_PATH.
const { PNG } = require('pngjs');
const fs = require('node:fs');
const dir = 'public/assets/hd-pixel/lf/';
fs.mkdirSync(dir + 'ready', { recursive: true });
function read(name) {
  return PNG.sync.read(fs.readFileSync(dir + 'lf-' + name + '.png'));
}
function write(name, png) {
  fs.writeFileSync(dir + 'ready/' + name + '.png', PNG.sync.write(png));
}

// White sheets have closed dark silhouettes. Only flood the white connected to the outside.
function extract(name, count, transparent = false) {
  const src = read(name),
    { width: w, height: h, data: d } = src;
  const seen = new Uint8Array(w * h);
  if (transparent) {
    for (let i = 0; i < seen.length; i++) {
      if (d[i * 4 + 3] < 96) seen[i] = 1;
    }
  }
  const q = new Int32Array(w * h);
  function visit(p, mask) {
    let start = 0,
      end = 0;
    let x0 = w,
      x1 = 0,
      y0 = h,
      y1 = 0;
    function add(i) {
      if (seen[i]) return;
      const k = i * 4;
      if (mask && Math.min(d[k], d[k + 1], d[k + 2]) < 195 && d[k + 3] > 60) return;
      seen[i] = 1;
      if (mask) d[k + 3] = 0;
      q[end++] = i;
    }
    add(p);
    while (start < end) {
      const i = q[start++],
        x = i % w,
        y = Math.floor(i / w);
      x0 = Math.min(x, x0);
      x1 = Math.max(x, x1);
      y0 = Math.min(y, y0);
      y1 = Math.max(y, y1);
      if (x > 0) add(i - 1);
      if (x < w - 1) add(i + 1);
      if (y > 0) add(i - w);
      if (y < h - 1) add(i + w);
    }
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, size: end };
  }
  for (let i = 0; !transparent && i < w; i++) {
    visit(i, true);
    visit(i + w * (h - 1), true);
  }
  for (let i = 0; !transparent && i < h; i++) {
    visit(i * w, true);
    visit(i * w + w - 1, true);
  }
  // Clear the enclosed openings between the arch and the planks.
  if (name === 'gerbang-pasar') {
    for (let i = 0; i < w * h; i++)
      if (!seen[i] && Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 246) visit(i, true);
  }
  const parts = [];
  for (let i = 0; i < seen.length; i++)
    if (!seen[i]) {
      const box = visit(i, false);
      if (box.size > 4000) parts.push(box);
    }
  parts.sort((a, b) => a.y + a.h / 2 - b.y - b.h / 2);
  if (parts.length !== count) throw Error(name + ' ' + JSON.stringify(parts));
  const cells = [];
  const cols = count === 16 ? 4 : Math.ceil(count / 2);
  for (let i = 0; i < count; i += cols)
    cells.push(...parts.slice(i, i + cols).sort((a, b) => a.x - b.x));
  console.log(name, cells.map((c) => c.w + 'x' + c.h).join(' '));
  return cells.map((box) => ({ src, ...box }));
}

function place(dest, cell, size, index, cols, scale, foot) {
  const { src, x, y, w, h } = cell;
  const dw = Math.round(w * scale),
    dh = Math.round(h * scale);
  const l = (index % cols) * size + Math.floor((size - dw) / 2);
  const t = Math.floor(index / cols) * size + (foot ? size - dh - 2 : Math.floor((size - dh) / 2));
  for (let j = 0; j < dh; j++)
    for (let i = 0; i < dw; i++) {
      const p =
        4 * ((y + Math.floor(((j + 0.5) * h) / dh)) * src.width + x + Math.floor(((i + 0.5) * w) / dw));
      dest.data.writeUInt32LE(src.data.readUInt32LE(p), 4 * ((t + j) * dest.width + l + i));
    }
}

// Register each stage by the masonry feet, including detached pillars.
// Each tuple gives centre X, baseline Y and the distance across the footings in source pixels.
const bases = {
  'gudang-beras-hp': [[295, 611, 358], [905, 611, 358], [296, 1279, 365], [891, 1280, 393]],
  'gerbang-pasar-hp': [[314, 591, 462], [941, 591, 462], [314, 1218, 462], [941, 1218, 462]],
};
for (const [name, anchors] of Object.entries(bases)) {
  if (process.argv.length > 2 && !process.argv.includes(name)) continue;
  const src = read(name);
  const out = new PNG({ width: 1024, height: 1024 });
  const scale = 504 / anchors[0][1];
  anchors.forEach(([cx, bottom, span], i) => {
    const y = i < 2 ? 0 : Math.floor(src.height / 2);
    const cell = { src, x: cx - 260, y, w: 520, h: bottom - y };
    place(out, cell, 512, i, 2, scale * anchors[0][2] / span, true);
  });
  write(name, out);
}

// These summon sheets have native alpha. Preserve highlights inside each silhouette.
for (const name of ['karto', 'oyen-duel', 'bandit']) {
  if (process.argv.length > 2 && !process.argv.includes(name)) continue;
  const cells = extract(name, 16, true);
  if (name === 'bandit') cells.push(...extract('bandit-bawa', 8, true));
  if (name === 'karto') cells.push(...extract('karto-jurus', 16, true));
  const out = new PNG({ width: 1024, height: cells.length * 64 });
  const heights = [
    216, 216, 216, 216, 212, 212, 206, 100, 182, 204, 206, 202, 216, 212, 167, 189,
    216, 216, 216, 216, 214, 214, 200, 214, 215, 220, 240, 195, 196, 185, 220, 215,
  ];
  cells.forEach((cell, i) => {
    const scale = name === 'oyen-duel' ? 0.79 : heights[i] / cell.h;
    place(out, cell, 256, i, 4, Math.min(250 / Math.max(cell.w, cell.h), scale), true);
  });
  write(name, out);
}

for (const name of [
  'joko',
  'sura',
  'preman',
  'laras',
  'warga-pria',
  'pedagang-solo',
  'ibu-pasar',
  'oyen',
  'items-sheet',
  'gerbang-pasar',
  'gudang-beras',
  'cutin-joko',
  'cutin-sura',
]) {
  if (process.argv.length > 2 && !process.argv.includes(name)) continue;
  const count = name === 'items-sheet' ? 6 : /^(cutin|gerbang|gudang)/.test(name) ? 1 : 8;
  const full = count === 8 && name !== 'oyen';
  if (
    !fs.existsSync(dir + 'lf-' + name + '.png') ||
    (full && !fs.existsSync(dir + 'lf-' + name + '-aksi.png'))
  )
    continue;
  try {
    const cells = extract(name, count);
    if (full) cells.push(...extract(name + '-aksi', 8), ...extract(name + '-bawa', 8));
    const size = count === 1 ? 640 : 256;
    const cols = Math.ceil(count / 2);
    const out = new PNG({ width: size * cols, height: (size * cells.length) / cols });
    const ratios = [
      1, 1, 1, 1, 0.94, 0.96, 0.96, 0.46, 0.8, 1, 1, 0.88, 1, 0.94, 0.78, 0.79, 1, 1, 1, 1, 1, 1, 0.9, 0.98,
    ];
    cells.forEach((cell, i) => {
      const max = (size - 6) / Math.max(cell.w, cell.h);
      const scale = full ? Math.min(max, (216 * ratios[i]) / cell.h) : max;
      place(out, cell, size, i, cols, scale, count === 8);
    });
    write(name, out);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
const effects = {
  hit: ['hit', 'dust'],
  jurus: ['hantaman-baja', 'renggut-sukma'],
  aura: ['aura-joko', 'raga-abadi'],
  tanah: ['tirta-suci', 'murka-jagat'],
  pulih: ['aji-raga', 'aura-sultan'],
};
for (const [key, names] of Object.entries(effects)) {
  if (process.argv.length > 2 && !process.argv.includes('fx-' + key)) continue;
  if (!fs.existsSync(dir + 'lf-fx-' + key + '.png')) continue;
  const src = read('fx-' + key);
  const w = Math.floor(src.width / 4),
    h = Math.floor(src.height / 2);
  names.forEach((name, row) => {
    const out = new PNG({ width: 1024, height: 256 });
    for (let i = 0; i < 4; i++) {
      place(out, { src, x: i * w, y: row * h, w, h }, 256, i, 4, Math.min(256 / w, 256 / h), false);
    }
    const d = out.data;
    for (let i = 0; i < d.length; i += 4) {
      const a = Math.max(d[i], d[i + 1], d[i + 2]);
      d[i + 3] = a < 15 ? 0 : a;
      if (a >= 15) for (let j = i; j < i + 3; j++) d[j] = Math.round((d[j] * 255) / a);
    }
    write(name, out);
  });
}
for (const name of ['cutin-karto', 'cutin-oyen']) {
  if (process.argv.length > 2 && !process.argv.includes(name)) continue;
  const out = new PNG({ width: 512, height: 512 });
  extract(name, 4, true).forEach((cell, i) =>
    place(out, cell, 256, i, 2, 250 / Math.max(cell.w, cell.h), true),
  );
  write(name, out);
}
