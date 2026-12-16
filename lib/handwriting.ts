// Turns a photo of handwriting on paper into clean "pen" strokes on a transparent
// background. Runs entirely in the browser on a <canvas>; nothing is uploaded.
//
// 1. prepareHandwriting(): measure how much darker each pixel is than the paper
//    around it. The paper's brightness is estimated locally (brightest pixel in
//    small blocks, spread and smoothed), so shadows and uneven light cancel out.
// 2. renderHandwriting(): keep pixels darker than a threshold, drop specks and
//    anything touching the photo's edge (table, shadows), trim to the writing,
//    and paint what's left in the chosen ink color.

export type Prepared = { width: number; height: number; darkness: Float32Array };

export type RenderOptions = {
  sensitivity: number; // 0–100: higher picks up fainter strokes (pencil, light pens)
  ink: [number, number, number];
  removeEdgeMarks: boolean;
};

const MAX_SIDE = 1400; // photos are scaled down to this, which keeps it fast on phones
const BLOCK = 8; // pixels per block when estimating the paper's brightness

export function prepareHandwriting(source: CanvasImageSource, srcWidth: number, srcHeight: number): Prepared {
  const scale = Math.min(1, MAX_SIDE / Math.max(srcWidth, srcHeight));
  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, width, height);
  const px = ctx.getImageData(0, 0, width, height).data;

  // Brightness of each pixel, 0–255.
  const light = new Float32Array(width * height);
  for (let i = 0, j = 0; i < light.length; i++, j += 4) {
    light[i] = 0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2];
  }

  // Paper brightness per block: the brightest pixel, spread to neighbors so
  // blocks full of ink still see paper, then smoothed.
  const bw = Math.ceil(width / BLOCK);
  const bh = Math.ceil(height / BLOCK);
  let paper: Float32Array = new Float32Array(bw * bh);
  for (let y = 0; y < height; y++) {
    const row = ((y / BLOCK) | 0) * bw;
    for (let x = 0; x < width; x++) {
      const k = row + ((x / BLOCK) | 0);
      const v = light[y * width + x];
      if (v > paper[k]) paper[k] = v;
    }
  }
  paper = maxFilter(paper, bw, bh, 2);
  paper = boxBlur(paper, bw, bh, 3);

  // How much darker than the paper each pixel is: 0 = paper, 1 = black.
  const darkness = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const fy = Math.min(bh - 1, Math.max(0, (y + 0.5) / BLOCK - 0.5));
    const y0 = Math.floor(fy);
    const y1 = Math.min(bh - 1, y0 + 1);
    const ty = fy - y0;
    for (let x = 0; x < width; x++) {
      const fx = Math.min(bw - 1, Math.max(0, (x + 0.5) / BLOCK - 0.5));
      const x0 = Math.floor(fx);
      const x1 = Math.min(bw - 1, x0 + 1);
      const tx = fx - x0;
      const top = paper[y0 * bw + x0] * (1 - tx) + paper[y0 * bw + x1] * tx;
      const bottom = paper[y1 * bw + x0] * (1 - tx) + paper[y1 * bw + x1] * tx;
      const bg = Math.max(1, top * (1 - ty) + bottom * ty);
      const d = 1 - light[y * width + x] / bg;
      darkness[y * width + x] = d < 0 ? 0 : d > 1 ? 1 : d;
    }
  }
  return { width, height, darkness };
}

export function renderHandwriting(prep: Prepared, opts: RenderOptions): HTMLCanvasElement | null {
  const { width: w, height: h, darkness } = prep;
  // Sensitivity 0–100 maps to a darkness threshold of 0.40 (only strong ink) … 0.06 (faint pencil).
  const threshold = 0.4 - (opts.sensitivity / 100) * 0.34;
  const soft = 0.1; // a soft edge keeps strokes smooth instead of jagged

  const alpha = new Float32Array(w * h);
  for (let i = 0; i < alpha.length; i++) {
    const a = (darkness[i] - threshold) / soft;
    alpha[i] = a <= 0 ? 0 : a >= 1 ? 1 : a;
  }

  // Look at each separate blob of ink. Drop tiny specks (paper grain, dust) and,
  // if asked, anything touching the photo's edge (the table, a shadow, a thumb).
  const minArea = Math.max(8, Math.round((w * h) / 120000));
  const seen = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let start = 0; start < alpha.length; start++) {
    if (seen[start] || alpha[start] === 0) continue;
    let head = 0, tail = 0, touchesEdge = false;
    queue[tail++] = start;
    seen[start] = 1;
    let cMinX = w, cMinY = h, cMaxX = -1, cMaxY = -1;
    while (head < tail) {
      const i = queue[head++];
      const x = i % w, y = (i / w) | 0;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touchesEdge = true;
      if (x < cMinX) cMinX = x;
      if (x > cMaxX) cMaxX = x;
      if (y < cMinY) cMinY = y;
      if (y > cMaxY) cMaxY = y;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const n = ny * w + nx;
          if (!seen[n] && alpha[n] > 0) {
            seen[n] = 1;
            queue[tail++] = n;
          }
        }
      }
    }
    // Not handwriting: the paper's own edge against the table shows up as a big
    // frame around everything, or as solid, thick bands along its sides. Writing
    // is thin strokes, so even a long line of it covers little of its box.
    const bw = cMaxX - cMinX + 1, bh = cMaxY - cMinY + 1;
    const fill = tail / (bw * bh);
    const frame = bw > 0.6 * w && bh > 0.6 * h;
    const band = (bw > 0.4 * w || bh > 0.4 * h) && fill > 0.4 && Math.min(bw, bh) > 0.015 * Math.max(w, h);
    if (tail < minArea || (opts.removeEdgeMarks && (touchesEdge || frame || band))) {
      for (let k = 0; k < tail; k++) alpha[queue[k]] = 0;
    } else {
      if (cMinX < minX) minX = cMinX;
      if (cMinY < minY) minY = cMinY;
      if (cMaxX > maxX) maxX = cMaxX;
      if (cMaxY > maxY) maxY = cMaxY;
    }
  }
  if (maxX < 0) return null; // no writing found

  // Thin the strokes a little, like a fine pen: each pixel is no more solid than
  // the average of its four neighbors, which shaves about half a pixel off every
  // edge while keeping the outline smooth.
  const thin = new Float32Array(alpha.length);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const i = y * w + x;
      if (alpha[i] === 0) continue;
      const n =
        ((x > 0 ? alpha[i - 1] : 0) + (x < w - 1 ? alpha[i + 1] : 0) +
          (y > 0 ? alpha[i - w] : 0) + (y < h - 1 ? alpha[i + w] : 0)) / 4;
      thin[i] = Math.min(alpha[i], n);
    }
  }
  alpha.set(thin);

  // Trim to the writing, with a little margin.
  const pad = Math.round(0.03 * Math.max(maxX - minX, maxY - minY)) + 8;
  const x0 = Math.max(0, minX - pad), y0 = Math.max(0, minY - pad);
  const x1 = Math.min(w - 1, maxX + pad), y1 = Math.min(h - 1, maxY + pad);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;

  const out = document.createElement("canvas");
  out.width = cw;
  out.height = ch;
  const ctx = out.getContext("2d")!;
  const img = ctx.createImageData(cw, ch);
  const [r, g, b] = opts.ink;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const a = alpha[(y + y0) * w + (x + x0)];
      if (a === 0) continue;
      const o = (y * cw + x) * 4;
      img.data[o] = r;
      img.data[o + 1] = g;
      img.data[o + 2] = b;
      img.data[o + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

// ----- Small image filters on a grid of values -----

function maxFilter(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) m = Math.max(m, src[y * w + k]);
      tmp[y * w + x] = m;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) m = Math.max(m, tmp[k * w + x]);
      out[y * w + x] = m;
    }
  return out;
}

function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0, n = 0;
      for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) { s += src[y * w + k]; n++; }
      tmp[y * w + x] = s / n;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0, n = 0;
      for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) { s += tmp[k * w + x]; n++; }
      out[y * w + x] = s / n;
    }
  return out;
}

// A made-up photo of a handwritten note: off-white paper on a wooden table, lit
// unevenly, so the test page can be tried without a camera.
export function samplePhoto(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 1500;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#6f5b47"; // table
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.save();
  ctx.translate(600, 760);
  ctx.rotate(-0.03);
  ctx.fillStyle = "#ece6da"; // paper
  ctx.fillRect(-520, -660, 1040, 1320);
  ctx.fillStyle = "#1f2b4d"; // ballpoint
  ctx.font = "italic 78px 'Bradley Hand', 'Segoe Script', 'Comic Sans MS', cursive";
  ["Happy birthday, Sam!", "Hope your day is", "full of cake and", "good friends.", "", "Love, Alex"].forEach((line, i) =>
    ctx.fillText(line, -430, -420 + i * 120),
  );
  ctx.restore();
  // A shadow falling across one corner, and a little grain.
  const shade = ctx.createLinearGradient(0, 0, 1200, 1500);
  shade.addColorStop(0, "rgba(0,0,0,0.38)");
  shade.addColorStop(0.55, "rgba(0,0,0,0.05)");
  shade.addColorStop(1, "rgba(0,0,0,0.18)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, c.width, c.height);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// ----- Placing the writing on the card -----

// Where the writing sits on the card: moved by x, y (in card widths), turned by
// `rotate` degrees and sized by `scale`, all around the card's center.
export type InkView = { x: number; y: number; scale: number; rotate: number };

// At scale 1 the writing fits inside this share of the card's width and height.
export const INK_AREA = 0.84;

// Draws the writing onto a transparent card-sized (4:5) image, exactly as the
// arranger shows it, and returns it as a PNG data URL.
export async function saveArrangedInk(src: string, view: InkView, cardWidth = 1200): Promise<string> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const W = cardWidth, H = Math.round((cardWidth * 5) / 4);
  const fit = Math.min((W * INK_AREA) / img.naturalWidth, (H * INK_AREA) / img.naturalHeight);
  const dw = img.naturalWidth * fit, dh = img.naturalHeight * fit;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(W / 2 + view.x * W, H / 2 + view.y * W);
  ctx.rotate((view.rotate * Math.PI) / 180);
  ctx.scale(view.scale, view.scale);
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  return canvas.toDataURL("image/png");
}
