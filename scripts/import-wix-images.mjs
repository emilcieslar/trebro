// Import original Wix images from the scrape archive into src/assets, resized to a sane master size.
// Astro then generates responsive AVIF/WebP variants at build time.
//
// usage: node scripts/import-wix-images.mjs scripts/images/home.json [path/to/scrape/media/images]
//
// Mapping file: [{ "src": "<wix file name>", "out": "<path under src/assets/images>" }]
// Photos without transparency are written as JPEG (q85); images with an alpha channel stay PNG.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const [mappingFile, srcDir = '../scrape/media/images'] = process.argv.slice(2);
if (!mappingFile) throw new Error('usage: import-wix-images.mjs <mapping.json> [srcDir]');
const MAX = 2400;
const outRoot = path.resolve('src/assets/images');
const mapping = JSON.parse(await fs.readFile(mappingFile, 'utf8'));

for (const { src, out } of mapping) {
  const input = sharp(path.join(srcDir, src)).rotate(); // honour EXIF orientation
  const { isOpaque } = await input.stats();
  const ext = isOpaque ? '.jpg' : '.png';
  const dest = path.join(outRoot, out.replace(/\.(jpe?g|png)$/i, '') + ext);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  const pipeline = input.resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true });
  const info = await (isOpaque ? pipeline.jpeg({ quality: 85, mozjpeg: true }) : pipeline.png({ compressionLevel: 9, palette: false })).toFile(dest);
  console.log(`${path.relative(process.cwd(), dest)}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}
