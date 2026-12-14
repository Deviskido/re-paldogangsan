import { deflateSync } from 'node:zlib';
import { BRAND_MARK, type PathCommand } from '../src/config/brand-mark';

type RGB = readonly [number, number, number];
type Point = readonly [number, number];

function parseHexColor(hex: string): RGB {
  const normalized = hex.replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Unsupported hex color: ${hex}`);
  }
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

function lerpColor(top: RGB, bottom: RGB, t: number): RGB {
  const clamped = Math.max(0, Math.min(1, t));
  return [
    top[0] + (bottom[0] - top[0]) * clamped,
    top[1] + (bottom[1] - top[1]) * clamped,
    top[2] + (bottom[2] - top[2]) * clamped,
  ];
}

function blendOver(base: RGB, overlay: RGB, alpha: number): RGB {
  const inv = 1 - alpha;
  return [
    base[0] * inv + overlay[0] * alpha,
    base[1] * inv + overlay[1] * alpha,
    base[2] * inv + overlay[2] * alpha,
  ];
}

function flattenPath(commands: readonly PathCommand[], curveSteps = 32): Point[] {
  const points: Point[] = [];
  let curX = 0;
  let curY = 0;

  for (const cmd of commands) {
    if (cmd.type === 'M' || cmd.type === 'L') {
      curX = cmd.x;
      curY = cmd.y;
      points.push([curX, curY]);
    } else if (cmd.type === 'Q') {
      const startX = curX;
      const startY = curY;
      for (let i = 1; i <= curveSteps; i++) {
        const t = i / curveSteps;
        const u = 1 - t;
        const x = u * u * startX + 2 * u * t * cmd.cx + t * t * cmd.x;
        const y = u * u * startY + 2 * u * t * cmd.cy + t * t * cmd.y;
        points.push([x, y]);
      }
      curX = cmd.x;
      curY = cmd.y;
    }
  }
  return points;
}

function pointInPolygon(x: number, y: number, polygon: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersects = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function pointInRoundedRect(
  x: number,
  y: number,
  left: number,
  top: number,
  width: number,
  height: number,
  radius: number,
): boolean {
  if (x < left || x > left + width || y < top || y > top + height) return false;
  const cx = left + width / 2;
  const cy = top + height / 2;
  const dx = Math.max(Math.abs(x - cx) - (width / 2 - radius), 0);
  const dy = Math.max(Math.abs(y - cy) - (height / 2 - radius), 0);
  return dx * dx + dy * dy <= radius * radius;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makePngChunk(type: string, data: Buffer): Buffer {
  const typeBuffer = Buffer.from(type, 'ascii');
  const lengthBuffer = Buffer.alloc(4);
  lengthBuffer.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuffer, data]);
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lengthBuffer, typeBuffer, data, crcBuffer]);
}

function encodeRgbaPng(width: number, height: number, rgba: Uint8Array): Buffer {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // deflate compression
  ihdr[11] = 0; // adaptive filtering
  ihdr[12] = 0; // no interlace

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter type 0 (None)
    raw.set(rgba.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }

  const compressed = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressed),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

export function renderBrandMarkPng(pixelSize: number): Buffer {
  const { size, radius, borderWidth, colors, sun, backMountain, frontMountain } = BRAND_MARK;
  const skyTop = parseHexColor(colors.skyTop);
  const skyBottom = parseHexColor(colors.skyBottom);
  const sunColor = parseHexColor(colors.sun);
  const backColor = parseHexColor(colors.backMountain);
  const frontColor = parseHexColor(colors.frontMountain);
  const borderColor = parseHexColor(colors.border);

  const backPoly = flattenPath(backMountain);
  const frontPoly = flattenPath(frontMountain);
  const sunRadiusSq = sun.r * sun.r;

  const samples = pixelSize <= 32 ? 8 : 4;
  const totalSamples = samples * samples;
  const rgba = new Uint8Array(pixelSize * pixelSize * 4);

  const innerInset = borderWidth;
  const innerSize = size - borderWidth * 2;
  const innerRadius = Math.max(0, radius - borderWidth);

  for (let py = 0; py < pixelSize; py++) {
    for (let px = 0; px < pixelSize; px++) {
      let accR = 0;
      let accG = 0;
      let accB = 0;
      let accA = 0;

      for (let sy = 0; sy < samples; sy++) {
        const vy = ((py + (sy + 0.5) / samples) / pixelSize) * size;
        for (let sx = 0; sx < samples; sx++) {
          const vx = ((px + (sx + 0.5) / samples) / pixelSize) * size;
          if (!pointInRoundedRect(vx, vy, 0, 0, size, size, radius)) continue;

          let color = lerpColor(skyTop, skyBottom, vy / size);

          const dx = vx - sun.cx;
          const dy = vy - sun.cy;
          if (dx * dx + dy * dy <= sunRadiusSq) {
            color = sunColor;
          }
          if (pointInPolygon(vx, vy, backPoly)) {
            color = backColor;
          }
          if (pointInPolygon(vx, vy, frontPoly)) {
            color = frontColor;
          }
          if (!pointInRoundedRect(vx, vy, innerInset, innerInset, innerSize, innerSize, innerRadius)) {
            color = blendOver(color, borderColor, colors.borderOpacity);
          }

          accR += color[0];
          accG += color[1];
          accB += color[2];
          accA += 1;
        }
      }

      const offset = (py * pixelSize + px) * 4;
      if (accA > 0) {
        rgba[offset] = Math.round(accR / accA);
        rgba[offset + 1] = Math.round(accG / accA);
        rgba[offset + 2] = Math.round(accB / accA);
        rgba[offset + 3] = Math.round((accA / totalSamples) * 255);
      }
    }
  }

  return encodeRgbaPng(pixelSize, pixelSize, rgba);
}

export function renderBrandFaviconIco(sizes: readonly number[] = [16, 32]): Buffer {
  const images = sizes.map(size => ({ size, png: renderBrandMarkPng(size) }));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(images.length, 4);

  const directory = Buffer.alloc(images.length * 16);
  let dataOffset = header.length + directory.length;

  images.forEach(({ size, png }, index) => {
    const entryOffset = index * 16;
    directory[entryOffset] = size >= 256 ? 0 : size;
    directory[entryOffset + 1] = size >= 256 ? 0 : size;
    directory[entryOffset + 2] = 0; // palette count
    directory[entryOffset + 3] = 0; // reserved
    directory.writeUInt16LE(1, entryOffset + 4); // color planes
    directory.writeUInt16LE(32, entryOffset + 6); // bits per pixel
    directory.writeUInt32LE(png.length, entryOffset + 8);
    directory.writeUInt32LE(dataOffset, entryOffset + 12);
    dataOffset += png.length;
  });

  return Buffer.concat([header, directory, ...images.map(item => item.png)]);
}
