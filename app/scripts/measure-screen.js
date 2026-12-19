/**
 * Mede a posição dos elementos de um print (PNG), para comparar o app com o Figma em números.
 *
 * Uso:  node scripts/measure-screen.js <arquivo.png> <escala> [x0 y0 x1 y1] [brilho mínimo]
 *
 * 1. Deixe o emulador com a mesma tela do Figma (414 × 736, em 3x):
 *      adb shell wm size 1242x2208 && adb shell wm density 480
 * 2. Tire o print do app e meça com escala 3:
 *      adb exec-out screencap -p > app.png && node scripts/measure-screen.js app.png 3
 * 3. Exporte o quadro do Figma em PNG 1x e meça com escala 1.
 * 4. Compare as linhas, descontando a altura da safe area no app.
 * 5. Volte o emulador ao normal:
 *      adb shell wm size reset && adb shell wm density reset
 *
 * Cada linha da saída é uma faixa de conteúdo claro sobre o fundo preto do app.
 */
const fs = require('fs');
const zlib = require('zlib');

const PNG_SIGNATURE_LENGTH = 8;
const EMPTY_ROWS_BETWEEN_BANDS = 2;

/** Decodifica PNG RGB/RGBA de 8 bits, o formato do screencap e do Figma. Evita uma dependência. */
function decodePng(file) {
  const bytes = fs.readFileSync(file);
  const data = [];
  let width, height, channels;

  for (let offset = PNG_SIGNATURE_LENGTH; offset < bytes.length; ) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('latin1', offset + 4, offset + 8);
    const chunk = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = chunk.readUInt32BE(0);
      height = chunk.readUInt32BE(4);
      channels = { 2: 3, 6: 4 }[chunk[9]];
      if (chunk[8] !== 8 || !channels) {
        throw new Error('Use um PNG RGB ou RGBA de 8 bits.');
      }
    } else if (type === 'IDAT') {
      data.push(chunk);
    }
    offset += 12 + length;
  }

  const raw = zlib.inflateSync(Buffer.concat(data));
  const stride = width * channels;
  const pixels = Buffer.alloc(stride * height);

  // Desfaz os filtros do PNG, em que cada byte é gravado como diferença dos vizinhos.
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let i = 0; i < stride; i++) {
      const left = i >= channels ? pixels[y * stride + i - channels] : 0;
      const up = y > 0 ? pixels[(y - 1) * stride + i] : 0;
      const upLeft =
        y > 0 && i >= channels ? pixels[(y - 1) * stride + i - channels] : 0;
      const predicted = [
        0,
        left,
        up,
        Math.floor((left + up) / 2),
        paeth(left, up, upLeft),
      ][filter];
      pixels[y * stride + i] = raw[y * (stride + 1) + 1 + i] + predicted;
    }
  }

  return {
    width,
    height,
    brightnessAt(x, y) {
      const p = y * stride + x * channels;
      const alpha = channels === 4 ? pixels[p + 3] / 255 : 1;
      return Math.max(pixels[p], pixels[p + 1], pixels[p + 2]) * alpha;
    },
  };
}

function paeth(left, up, upLeft) {
  const estimate = left + up - upLeft;
  const [dLeft, dUp, dUpLeft] = [left, up, upLeft].map(v =>
    Math.abs(estimate - v),
  );
  if (dLeft <= dUp && dLeft <= dUpLeft) {
    return left;
  }
  return dUp <= dUpLeft ? up : upLeft;
}

function findBands(image, scale, region, minBrightness) {
  const [x0, y0, x1, y1] = region.map(value => Math.round(value * scale));
  const bands = [];
  let band = null;

  for (let y = y0; y < Math.min(y1, image.height); y++) {
    let left = null;
    let right = null;
    for (let x = x0; x < Math.min(x1, image.width); x++) {
      if (image.brightnessAt(x, y) > minBrightness) {
        left ??= x;
        right = x + 1;
      }
    }
    if (left === null) {
      continue;
    }
    if (!band || y - band.bottom >= EMPTY_ROWS_BETWEEN_BANDS * scale) {
      band = { left, right, top: y, bottom: y + 1 };
      bands.push(band);
    } else {
      band.left = Math.min(band.left, left);
      band.right = Math.max(band.right, right);
      band.bottom = y + 1;
    }
  }
  return bands;
}

function main([file, scaleText, ...rest]) {
  const scale = Number(scaleText);
  if (!file || !scale) {
    console.error(
      'Uso: node scripts/measure-screen.js <arquivo.png> <escala> [x0 y0 x1 y1] [brilho mínimo]',
    );
    process.exit(1);
  }

  const image = decodePng(file);
  const numbers = rest.map(Number);
  const region =
    numbers.length >= 4
      ? numbers.slice(0, 4)
      : [0, 0, image.width / scale, image.height / scale];
  const minBrightness = numbers[4] ?? 90;
  const format = value => (value / scale).toFixed(1).padStart(7);

  console.log('   topo   esq.  larg.   alt.');
  for (const b of findBands(image, scale, region, minBrightness)) {
    console.log(
      [b.top, b.left, b.right - b.left, b.bottom - b.top].map(format).join(''),
    );
  }
}

main(process.argv.slice(2));
