// Lists the designs that don't have a usable print file yet:
//
//   npm run print-check
//
// A print file is public/img/print/<file>.jpg, 5:7 and at least 1000 × 1400
// (200 dpi at 5 × 7 in). Make one with scripts/card-images.mts.
import sharp from "sharp";
import { designs } from "../lib/designs";

const missing: string[] = [];
const problems: string[] = [];
for (const d of designs) {
  const meta = await sharp(`public/img/print/${d.file}.jpg`).metadata().catch(() => null);
  if (!meta) { missing.push(`  #${d.id}  ${d.name}  (${d.file})`); continue; }
  const { width = 0, height = 0 } = meta;
  if (Math.abs(width / height - 5 / 7) > 0.01) problems.push(`  #${d.id}  ${d.name}: ${width} × ${height} isn't 5:7`);
  else if (width < 1000) problems.push(`  #${d.id}  ${d.name}: ${width} × ${height} is too small`);
}
console.log(`${designs.length - missing.length - problems.length} of ${designs.length} designs are ready to print.\n`);
if (missing.length) console.log(`No print file (${missing.length}):\n${missing.join("\n")}\n`);
if (problems.length) console.log(`Needs a better print file (${problems.length}):\n${problems.join("\n")}\n`);
