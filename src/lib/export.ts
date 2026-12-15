import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { DEFAULT_DPI } from '../constants';
import type { Student } from '../types';
import { slugifyFileName } from './utils';

export interface PrintConfig {
  widthMm: number;
  heightMm: number;
  bleedMm: number;
  cropMarks: boolean;
}

export function getPdfPageSize(config: PrintConfig): { width: number; height: number } {
  const bleed = Math.max(0, config.bleedMm);
  return {
    width: config.widthMm + bleed * 2,
    height: config.heightMm + bleed * 2,
  };
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeUint32(bytes: Uint8Array, offset: number, value: number): void {
  bytes[offset] = (value >>> 24) & 0xff;
  bytes[offset + 1] = (value >>> 16) & 0xff;
  bytes[offset + 2] = (value >>> 8) & 0xff;
  bytes[offset + 3] = value & 0xff;
}

export function insertPngDpi(input: Uint8Array, dpi = DEFAULT_DPI): Uint8Array {
  const signature = input.slice(0, 8);
  const expectedSignature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (!expectedSignature.every((byte, index) => signature[index] === byte)) return input;

  const ppm = Math.round(dpi / 0.0254);
  const physData = new Uint8Array(9);
  writeUint32(physData, 0, ppm);
  writeUint32(physData, 4, ppm);
  physData[8] = 1;

  const typeAndData = new Uint8Array(4 + physData.length);
  typeAndData.set([112, 72, 89, 115], 0); // pHYs
  typeAndData.set(physData, 4);
  const chunk = new Uint8Array(12 + physData.length);
  writeUint32(chunk, 0, physData.length);
  chunk.set(typeAndData, 4);
  writeUint32(chunk, chunk.length - 4, crc32(typeAndData));

  const pieces: Uint8Array[] = [signature];
  let offset = 8;
  let inserted = false;
  while (offset + 12 <= input.length) {
    const length = ((input[offset] << 24) | (input[offset + 1] << 16) | (input[offset + 2] << 8) | input[offset + 3]) >>> 0;
    const type = String.fromCharCode(input[offset + 4], input[offset + 5], input[offset + 6], input[offset + 7]);
    const total = 12 + length;
    if (offset + total > input.length) break;
    if (type === 'IHDR') {
      pieces.push(input.slice(offset, offset + total));
      pieces.push(chunk);
      inserted = true;
    } else if (type !== 'pHYs') {
      pieces.push(input.slice(offset, offset + total));
    }
    offset += total;
    if (type === 'IEND') break;
  }
  if (!inserted) {
    pieces.splice(1, 0, chunk);
  }

  const outputLength = pieces.reduce((sum, piece) => sum + piece.length, 0);
  const output = new Uint8Array(outputLength);
  let cursor = 0;
  for (const piece of pieces) {
    output.set(piece, cursor);
    cursor += piece.length;
  }
  return output;
}

export async function canvasToPngBlob(canvas: HTMLCanvasElement, dpi = DEFAULT_DPI): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG encoding failed');
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const withDpi = insertPngDpi(bytes, dpi);
  return new Blob([withDpi as BlobPart], { type: 'image/png' });
}

function drawCropMarks(pdf: jsPDF, config: PrintConfig): void {
  if (!config.cropMarks || config.bleedMm <= 0) return;
  const bleed = config.bleedMm;
  const { width, height } = getPdfPageSize(config);
  const length = bleed * 0.9;
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.18);
  const trimLeft = bleed;
  const trimRight = width - bleed;
  const trimTop = bleed;
  const trimBottom = height - bleed;

  pdf.line(0, trimTop, length, trimTop);
  pdf.line(trimLeft, 0, trimLeft, length);
  pdf.line(trimRight - length, trimTop, width, trimTop);
  pdf.line(trimRight, 0, trimRight, length);
  pdf.line(0, trimBottom, length, trimBottom);
  pdf.line(trimLeft, height - length, trimLeft, height);
  pdf.line(trimRight - length, trimBottom, width, trimBottom);
  pdf.line(trimRight, height - length, trimRight, height);
}

export async function createPdfDocument(
  students: Student[],
  render: (student: Student) => Promise<HTMLCanvasElement>,
  config: PrintConfig,
): Promise<jsPDF> {
  const { width, height } = getPdfPageSize(config);
  const orientation: 'landscape' | 'portrait' = width > height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({ orientation, unit: 'mm', format: [width, height], compress: true });
  const bleed = Math.max(0, config.bleedMm);

  for (let index = 0; index < students.length; index += 1) {
    if (index > 0) pdf.addPage([width, height], orientation);
    const canvas = await render(students[index]);
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', bleed, bleed, config.widthMm, config.heightMm, undefined, 'FAST');
    drawCropMarks(pdf, config);
  }
  return pdf;
}

export async function createPngZip(
  students: Student[],
  render: (student: Student) => Promise<HTMLCanvasElement>,
): Promise<Blob> {
  const zip = new JSZip();
  const used = new Set<string>();
  for (let index = 0; index < students.length; index += 1) {
    const student = students[index];
    const canvas = await render(student);
    const blob = await canvasToPngBlob(canvas);
    const base = slugifyFileName(`${student.studentId || 'student'}_${student.nameEn || student.nameAr || 'card'}`);
    let fileName = `${base}.png`;
    let suffix = 2;
    while (used.has(fileName)) {
      fileName = `${base}_${suffix}.png`;
      suffix += 1;
    }
    used.add(fileName);
    zip.file(fileName, blob);
  }
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}
