import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BRAND } from '../src/config/brand';

const root = resolve(__dirname, '..');

function syncHeading(relativePath: string, suffix = '') {
  const filePath = resolve(root, relativePath);
  const content = readFileSync(filePath, 'utf8');
  const expected = `# ${BRAND.name}${suffix}`;
  const updated = content.replace(/^# .+$/m, expected);
  if (updated !== content) {
    writeFileSync(filePath, updated, 'utf8');
    console.log(`Updated ${relativePath} → ${expected}`);
  } else {
    console.log(`Up to date: ${relativePath}`);
  }
}

async function syncTitleFont() {
  const chars = Array.from(
    new Set((BRAND.name + BRAND.heroHeadline.join('')).replace(/\s+/g, ''))
  ).sort().join('');
  const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&text=${encodeURIComponent(chars)}`;
  const cssResponse = await fetch(cssUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    },
  });
  if (!cssResponse.ok) throw new Error(`Google Fonts CSS request failed (${cssResponse.status})`);
  const css = await cssResponse.text();
  const match = css.match(/src:\s*url\(([^)]+)\)\s*format\('woff2'\)/);
  if (!match) throw new Error('Could not find woff2 font URL in Google Fonts CSS response');
  const fontResponse = await fetch(match[1]);
  if (!fontResponse.ok) throw new Error(`Font download failed (${fontResponse.status})`);
  const fontData = Buffer.from(await fontResponse.arrayBuffer());
  const fontPath = resolve(root, 'public/fonts/PaldoTitle.woff2');
  writeFileSync(fontPath, fontData);
  console.log(`Updated public/fonts/PaldoTitle.woff2 (${fontData.length} bytes, ${chars.length} glyphs: ${chars})`);
}

async function main() {
  syncHeading('README.md');
  syncHeading('명세.md', ' 구현 명세');
  if (!process.argv.includes('--skip-font')) {
    await syncTitleFont();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
