import { getPdfPageSize, insertPngDpi } from '../lib/export';
import { slugifyFileName } from '../lib/utils';

function chunk(type: string, data: Uint8Array): Uint8Array {
  const result = new Uint8Array(12 + data.length);
  const typeBytes = Array.from(type, (char) => char.charCodeAt(0));
  result.set([typeBytes[0], typeBytes[1], typeBytes[2], typeBytes[3]], 4);
  result.set(data, 8);
  result[0] = data.length >>> 24;
  result[1] = data.length >>> 16;
  result[2] = data.length >>> 8;
  result[3] = data.length;
  return result;
}

function readUInt32(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}

describe('export helpers', () => {
  it('keeps the default PDF page exactly at the card size', () => {
    expect(
      getPdfPageSize({ widthMm: 85.6, heightMm: 54, bleedMm: 0, cropMarks: false }),
    ).toEqual({ width: 85.6, height: 54 });
    expect(
      getPdfPageSize({ widthMm: 85.6, heightMm: 54, bleedMm: 3, cropMarks: true }),
    ).toEqual({ width: 91.6, height: 60 });
  });

  it('inserts a 300 DPI pHYs chunk after IHDR', () => {
    const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const ihdr = chunk('IHDR', new Uint8Array(13));
    const iend = chunk('IEND', new Uint8Array());
    const png = new Uint8Array(signature.length + ihdr.length + iend.length);
    png.set(signature, 0);
    png.set(ihdr, signature.length);
    png.set(iend, signature.length + ihdr.length);

    const result = insertPngDpi(png, 300);
    const types: string[] = [];
    let offset = 8;
    let ppm = 0;
    while (offset + 12 <= result.length) {
      const length = readUInt32(result, offset);
      const type = String.fromCharCode(result[offset + 4], result[offset + 5], result[offset + 6], result[offset + 7]);
      types.push(type);
      if (type === 'pHYs') ppm = readUInt32(result, offset + 8);
      offset += 12 + length;
      if (type === 'IEND') break;
    }
    expect(types).toEqual(['IHDR', 'pHYs', 'IEND']);
    expect(ppm).toBe(11811);
  });

  it('creates safe file names for Arabic and mixed IDs', () => {
    expect(slugifyFileName('STU-1 / محمد أحمد')).toBe('STU-1_محمد_أحمد');
    expect(slugifyFileName('')).toBe('card');
  });
});
