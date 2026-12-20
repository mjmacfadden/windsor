// Makes every image a design needs from one source file (any size or format):
//
//   npx tsx scripts/card-images.mts <source image> <design file name>
//   e.g. npx tsx scripts/card-images.mts ~/Downloads/Gemini_Generated_Image_x.png new_year_groovy
//
// The design file name is the `file` in lib/designs.ts: occasion first, then a
// short description, lowercase with underscores (birthday_owl, new_year_groovy).
// It writes, in public/img:
//   print/<file>.jpg    full size, for Printful (trimmed to 5:7, nothing scaled)
//   <file>.webp         800 × 1120, the card on screen
//   <file>.jpg          800 × 1120, the picture for link previews
//   thumbs/<file>.webp  320 × 448, the grid thumbnail
// A source that isn't 5:7 is trimmed evenly from the longer side.
import sharp from "sharp";

const [source, file] = process.argv.slice(2);
if (!source || !file || !/^[a-z0-9]+(_[a-z0-9]+)+$/.test(file)) {
  console.error("Usage: npx tsx scripts/card-images.mts <source image> <occasion_description>");
  process.exit(1);
}

const { width = 0, height = 0 } = await sharp(source).metadata();
// The largest 5:7 area in the middle of the source.
const w = Math.min(width, Math.round((height * 5) / 7));
const h = Math.min(height, Math.round((w * 7) / 5));
const box = { left: Math.floor((width - w) / 2), top: Math.floor((height - h) / 2), width: w, height: h };
const card = () => sharp(source).rotate().extract(box);

await card().jpeg({ quality: 95 }).toFile(`public/img/print/${file}.jpg`);
await card().resize(800, 1120).webp({ quality: 82 }).toFile(`public/img/${file}.webp`);
await card().resize(800, 1120).jpeg({ quality: 85 }).toFile(`public/img/${file}.jpg`);
await card().resize(320, 448).webp({ quality: 75 }).toFile(`public/img/thumbs/${file}.webp`);

const dpi = Math.round(w / 5);
console.log(`${file}: print file ${w} × ${h} (${dpi} dpi at 5 × 7 in${dpi < 200 ? " — too small to print well" : ""})`);
