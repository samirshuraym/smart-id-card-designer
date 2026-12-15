import QRCode from 'qrcode';
import {
  DEFAULT_CARD_HEIGHT_MM,
  DEFAULT_CARD_WIDTH_MM,
  DEFAULT_DPI,
} from '../constants';
import type {
  CardGeometry,
  CardLanguageMode,
  CardTemplate,
  FieldKey,
  ImageAsset,
  ImageBox,
  OrganizationSettings,
  Student,
  TextAlign,
  TextFieldStyle,
} from '../types';
import { formatCardDate, isHexColor } from './utils';

const ARABIC_RANGE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/u;

export type TextDirection = 'ltr' | 'rtl';

export interface RenderOptions {
  widthMm: number;
  heightMm: number;
  showQr: boolean;
  pxPerMm?: number;
}

export interface CardRenderRequest {
  org: OrganizationSettings;
  student: Student;
  template: CardTemplate;
  options: RenderOptions;
}

export interface TextLine {
  text: string;
  fontSize: number;
}

export interface TextLayoutOptions {
  text: string;
  width: number;
  height: number;
  fontSize: number;
  maxLines: 1 | 2;
  measure: (text: string, fontSize: number) => number;
  minFontSize?: number;
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();
let fontsPromise: Promise<unknown> | null = null;

export function containsArabic(text: string): boolean {
  return ARABIC_RANGE.test(text);
}

export function getTextDirection(text: string): TextDirection {
  return containsArabic(text) ? 'rtl' : 'ltr';
}

function graphemes(text: string): string[] {
  const Segmenter = (Intl as unknown as {
    Segmenter?: new (locale: string, options: { granularity: 'grapheme' }) => {
      segment(input: string): Iterable<{ segment: string }>;
    };
  }).Segmenter;
  if (Segmenter) {
    const segmenter = new Segmenter('und', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

function wrapIntoLines(
  text: string,
  fontSize: number,
  maxWidth: number,
  maxLines: number,
  measure: (value: string, size: number) => number,
): string[] | null {
  if (measure(text, fontSize) <= maxWidth) return [text];

  const words = text.split(/\s+/u).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate, fontSize) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      current = '';
    }
    if (measure(word, fontSize) <= maxWidth) {
      current = word;
      continue;
    }
    // A single long token: split by grapheme so Arabic diacritics stay attached.
    let piece = '';
    for (const character of graphemes(word)) {
      if (measure(piece + character, fontSize) <= maxWidth) {
        piece += character;
      } else {
        if (piece) lines.push(piece);
        piece = character;
      }
      if (lines.length >= maxLines) return null;
    }
    current = piece;
  }
  if (current) lines.push(current);
  return lines.length <= maxLines && lines.length > 0 ? lines : null;
}

function truncateToWidth(
  text: string,
  fontSize: number,
  maxWidth: number,
  measure: (value: string, size: number) => number,
): string {
  if (measure(text, fontSize) <= maxWidth) return text;
  const characters = graphemes(text);
  let result = '';
  for (const character of characters) {
    if (measure(result + character + '…', fontSize) > maxWidth) break;
    result += character;
  }
  return `${result}…`;
}

export function planTextLayout(options: TextLayoutOptions): TextLine[] {
  const { text, width, height, fontSize, maxLines, measure } = options;
  if (!text.trim()) return [];
  const minFontSize = options.minFontSize ?? Math.max(1.1, fontSize * 0.5);
  const lineHeightFactor = 1.16;

  for (let size = fontSize; size >= minFontSize; size -= 0.25) {
    const lines = wrapIntoLines(text, size, width, maxLines, measure);
    if (!lines) continue;
    if (lines.length * size * lineHeightFactor > height) continue;
    return lines.map((line) => ({ text: line, fontSize: size }));
  }

  const fallbackSize = minFontSize;
  const fallback = wrapIntoLines(text, fallbackSize, width, 2, measure) ?? [text];
  return fallback.map((line) => ({
    text: truncateToWidth(line, fallbackSize, width, measure),
    fontSize: fallbackSize,
  })).slice(0, maxLines === 1 ? 1 : 2);
}

function resolveColor(value: string, fallback: string): string {
  return isHexColor(value) ? value : fallback;
}

export function resolveTemplateColors(
  geometry: CardGeometry,
  org: OrganizationSettings,
): CardGeometry {
  if (!geometry.useBrand) return geometry;
  return {
    ...geometry,
    accent: resolveColor(org.primaryColor, geometry.accent),
    secondaryAccent: resolveColor(org.secondaryColor, geometry.secondaryAccent),
  };
}

function fieldValue(
  field: FieldKey,
  org: OrganizationSettings,
  student: Student,
  mode: CardLanguageMode,
): string {
  const lang: 'ar' | 'en' = mode === 'ar' ? 'ar' : 'en';
  switch (field) {
    case 'nameAr':
      if (mode === 'en') return '';
      return student.nameAr || (mode === 'bilingual' ? '' : student.nameEn);
    case 'nameEn':
      if (mode === 'ar') return '';
      return student.nameEn || (mode === 'bilingual' ? '' : student.nameAr);
    case 'studentId':
      return student.studentId;
    case 'department':
      return student.department;
    case 'course':
      return student.course;
    case 'supervisor':
      return student.supervisor;
    case 'enrollmentDate':
      return formatCardDate(student.enrollmentDate, lang);
    case 'expiryDate':
      return formatCardDate(student.expiryDate, lang);
    case 'status': {
      const labels = {
        active: { ar: 'نشط', en: 'Active' },
        expired: { ar: 'منتهي', en: 'Expired' },
        suspended: { ar: 'موقوف', en: 'Suspended' },
      }[student.status];
      if (!labels) return '';
      if (mode === 'bilingual') return `${labels.ar} / ${labels.en}`;
      return labels[lang];
    }
    case 'orgNameAr':
      if (mode === 'en') return '';
      return org.nameAr || (mode === 'bilingual' ? '' : org.nameEn);
    case 'orgNameEn':
      if (mode === 'ar') return '';
      return org.nameEn || (mode === 'bilingual' ? '' : org.nameAr);
    case 'orgDirector':
      return org.directorName;
    case 'orgSupervisor':
      return org.supervisorName;
    case 'address':
      return org.address;
    case 'phone':
      return org.phone;
    case 'email':
      return org.email;
    case 'website':
      return org.website;
    default:
      return '';
  }
}

function fontStack(style: TextFieldStyle, text: string): string {
  const preferLatin = style.font === 'latin' || (style.font === 'auto' && !containsArabic(text));
  return preferLatin ? '"Inter", "Cairo", sans-serif' : '"Cairo", "Inter", sans-serif';
}

function physicalAlignment(align: TextAlign, direction: TextDirection): CanvasTextAlign {
  if (align === 'center') return 'center';
  if (align === 'start') return direction === 'rtl' ? 'right' : 'left';
  return direction === 'rtl' ? 'left' : 'right';
}

function anchorX(align: TextAlign, direction: TextDirection, x: number, w: number): number {
  if (align === 'center') return x + w / 2;
  if (align === 'start') return direction === 'rtl' ? x + w : x;
  return direction === 'rtl' ? x : x + w;
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(dataUrl);
  if (cached) return cached;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Image decode failed'));
    image.src = dataUrl;
  });
  imageCache.set(dataUrl, promise);
  promise.catch(() => imageCache.delete(dataUrl));
  return promise;
}

async function drawAssetImage(
  ctx: CanvasRenderingContext2D,
  asset: ImageAsset | null,
  rect: ImageBox,
  sx: number,
  sy: number,
): Promise<void> {
  if (!asset || !rect.visible) return;
  try {
    const image = await loadImage(asset.dataUrl);
    const x = rect.x * sx;
    const y = rect.y * sy;
    const w = rect.w * sx;
    const h = rect.h * sy;
    const ratio = Math.min(w / image.naturalWidth, h / image.naturalHeight);
    const drawW = image.naturalWidth * ratio;
    const drawH = image.naturalHeight * ratio;
    ctx.drawImage(image, x + (w - drawW) / 2, y + (h - drawH) / 2, drawW, drawH);
  } catch {
    // A missing or undecodable optional image must not stop card rendering.
  }
}

async function drawBackgroundImage(
  ctx: CanvasRenderingContext2D,
  src: string | undefined,
  width: number,
  height: number,
): Promise<void> {
  if (!src) return;
  try {
    const image = await loadImage(src);
    const ratio = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const drawW = image.naturalWidth * ratio;
    const drawH = image.naturalHeight * ratio;
    ctx.drawImage(image, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
  } catch {
    // A missing decorative background must not stop card rendering.
  }
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
): void {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  points: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI * i) / points - Math.PI / 2;
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawDecorative(
  ctx: CanvasRenderingContext2D,
  geometry: CardGeometry,
  sx: number,
  sy: number,
): void {
  const { decorative, accent, secondaryAccent, border, background } = geometry;
  const cardW = DEFAULT_CARD_WIDTH_MM * sx;
  const cardH = DEFAULT_CARD_HEIGHT_MM * sy;

  ctx.save();
  switch (decorative) {
    case 'modern': {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, cardW, 16 * sy);
      ctx.fillStyle = secondaryAccent;
      ctx.fillRect(0, 15.2 * sy, cardW, 0.8 * sy);
      ctx.strokeStyle = border;
      ctx.lineWidth = Math.max(0.4, 0.3 * sx);
      ctx.strokeRect(0.5 * sx, 0.5 * sy, cardW - sx, cardH - sy);
      break;
    }
    case 'luxury': {
      const gradient = ctx.createLinearGradient(0, 0, cardW, cardH);
      gradient.addColorStop(0, background);
      gradient.addColorStop(1, '#12483E');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, cardW, cardH);
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(0.8, 0.45 * sx);
      ctx.strokeRect(2 * sx, 2 * sy, cardW - 4 * sx, cardH - 4 * sy);
      ctx.strokeStyle = secondaryAccent;
      ctx.lineWidth = Math.max(0.4, 0.2 * sx);
      ctx.strokeRect(2.8 * sx, 2.8 * sy, cardW - 5.6 * sx, cardH - 5.6 * sy);
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = secondaryAccent;
      for (let i = 0; i < 4; i += 1) {
        const inset = 4 * sx + i * 0.7 * sx;
        ctx.beginPath();
        ctx.moveTo(inset, 4 * sy);
        ctx.lineTo(cardW - inset, 4 * sy);
        ctx.stroke();
      }
      break;
    }
    case 'navy': {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, cardW, 16 * sy);
      ctx.fillStyle = secondaryAccent;
      ctx.fillRect(0, 16 * sy, cardW, 0.7 * sy);
      ctx.fillStyle = accent;
      ctx.fillRect(0, cardH - 1.2 * sy, cardW, 1.2 * sy);
      break;
    }
    case 'minimal': {
      ctx.strokeStyle = border;
      ctx.lineWidth = Math.max(0.5, 0.25 * sx);
      ctx.beginPath();
      ctx.moveTo(3 * sx, 16.4 * sy);
      ctx.lineTo(cardW - 3 * sx, 16.4 * sy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(61.5 * sx, 32 * sy);
      ctx.lineTo(61.5 * sx, 49 * sy);
      ctx.stroke();
      break;
    }
    case 'geometric': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(0.5, 0.3 * sx);
      ctx.strokeRect(2 * sx, 2 * sy, cardW - 4 * sx, cardH - 4 * sy);
      ctx.save();
      ctx.beginPath();
      ctx.rect(67 * sx, 2.5 * sy, 16.5 * sx, cardH - 5 * sy);
      ctx.clip();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = accent;
      ctx.fillRect(67 * sx, 2.5 * sy, 16.5 * sx, cardH - 5 * sy);
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = secondaryAccent;
      ctx.lineWidth = Math.max(0.4, 0.18 * sx);
      for (let row = 0; row < 5; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          const cx = (69 + col * 7) * sx;
          const cy = (8 + row * 10) * sy;
          drawStar(ctx, cx, cy, 3.2 * sx, 1.5 * sx, 8);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx - 3.2 * sx, cy);
          ctx.lineTo(cx + 3.2 * sx, cy);
          ctx.moveTo(cx, cy - 3.2 * sy);
          ctx.lineTo(cx, cy + 3.2 * sy);
          ctx.stroke();
        }
      }
      ctx.restore();
      break;
    }
    case 'colorful': {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, 24 * sx, cardH);
      ctx.fillStyle = secondaryAccent;
      ctx.fillRect(0, cardH - 2 * sy, 24 * sx, 2 * sy);
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = secondaryAccent;
      ctx.beginPath();
      ctx.arc(cardW, 0, 20 * sx, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = border;
      ctx.lineWidth = Math.max(0.4, 0.25 * sx);
      ctx.strokeRect(25 * sx, 2 * sy, cardW - 27 * sx, cardH - 4 * sy);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

function drawQr(
  ctx: CanvasRenderingContext2D,
  text: string,
  rect: ImageBox,
  sx: number,
  sy: number,
  color: string,
): void {
  if (!rect.visible || !text.trim()) return;
  try {
    const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
    const modules = qr.modules;
    const size = modules.size;
    const x = rect.x * sx;
    const y = rect.y * sy;
    const w = rect.w * sx;
    const h = rect.h * sy;
    ctx.save();
    roundedRect(ctx, x - 0.7 * sx, y - 0.7 * sy, w + 1.4 * sx, h + 1.4 * sy, 0.8 * sx);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    const quiet = 2;
    const total = size + quiet * 2;
    const moduleSize = Math.min(w / total, h / total);
    const originX = x + (w - moduleSize * total) / 2 + moduleSize * quiet;
    const originY = y + (h - moduleSize * total) / 2 + moduleSize * quiet;
    ctx.fillStyle = color;
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (modules.get(row, col)) {
          ctx.fillRect(originX + col * moduleSize, originY + row * moduleSize, moduleSize + 0.2, moduleSize + 0.2);
        }
      }
    }
    ctx.restore();
  } catch {
    // QR generation is optional and must never break the card.
  }
}

function drawField(
  ctx: CanvasRenderingContext2D,
  key: FieldKey,
  style: TextFieldStyle,
  value: string,
  sx: number,
  sy: number,
  fontScale: number,
  fallbackColor: string,
): void {
  if (!style.visible || !value.trim()) return;
  const label = style.showLabel
    ? style.labelAr || style.labelEn
    : '';
  const text = label ? `${label}: ${value}` : value;
  const direction = getTextDirection(text);
  const x = style.x * sx;
  const y = style.y * sy;
  const w = style.w * sx;
  const h = style.h * sy;
  const baseFontSize = style.fontSize * fontScale;

  ctx.save();
  ctx.font = `${style.weight} ${baseFontSize}px ${fontStack(style, text)}`;
  const lines = planTextLayout({
    text,
    width: w,
    height: h,
    fontSize: baseFontSize,
    maxLines: style.maxLines,
    measure: (line, fontSize) => {
      ctx.font = `${style.weight} ${fontSize}px ${fontStack(style, line)}`;
      return ctx.measureText(line).width;
    },
  });
  ctx.textBaseline = 'top';
  ctx.direction = direction;
  ctx.textAlign = physicalAlignment(style.align as TextAlign, direction);
  ctx.fillStyle = resolveColor(style.color, fallbackColor);
  const anchor = anchorX(style.align as TextAlign, direction, x, w);
  const lineHeight = (lines[0]?.fontSize ?? baseFontSize) * 1.16;
  const startY = y + Math.max(0, (h - lines.length * lineHeight) / 2);
  lines.forEach((line, index) => {
    ctx.font = `${style.weight} ${line.fontSize}px ${fontStack(style, line.text)}`;
    ctx.fillText(line.text, anchor, startY + index * lineHeight);
  });
  ctx.restore();
  void key;
}

async function waitForFonts(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  if (!fontsPromise) fontsPromise = document.fonts.ready;
  await fontsPromise;
}

export function getExportPixelSize(
  widthMm: number,
  heightMm: number,
  dpi = DEFAULT_DPI,
): { width: number; height: number } {
  const pxPerMm = dpi / 25.4;
  return {
    width: Math.round(widthMm * pxPerMm),
    height: Math.round(heightMm * pxPerMm),
  };
}

export async function renderCard(
  canvas: HTMLCanvasElement,
  request: CardRenderRequest,
): Promise<HTMLCanvasElement> {
  await waitForFonts();
  const { org, student, template, options } = request;
  const pxPerMm = options.pxPerMm ?? DEFAULT_DPI / 25.4;
  const width = Math.max(1, Math.round(options.widthMm * pxPerMm));
  const height = Math.max(1, Math.round(options.heightMm * pxPerMm));
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is not available');

  const sx = canvas.width / DEFAULT_CARD_WIDTH_MM;
  const sy = canvas.height / DEFAULT_CARD_HEIGHT_MM;
  const fontScale = Math.min(sx, sy);
  const colors = resolveTemplateColors(template.geometry, org);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = resolveColor(colors.background, '#FFFFFF');
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await drawBackgroundImage(ctx, colors.backgroundImage, canvas.width, canvas.height);
  drawDecorative(ctx, colors, sx, sy);

  await drawAssetImage(ctx, org.logo, template.geometry.logo, sx, sy);
  await drawAssetImage(ctx, org.signature, template.geometry.signature, sx, sy);
  await drawAssetImage(ctx, org.stamp, template.geometry.stamp, sx, sy);

  for (const key of Object.keys(colors.fields) as FieldKey[]) {
    drawField(ctx, key, colors.fields[key], fieldValue(key, org, student, org.cardLangMode), sx, sy, fontScale, colors.text);
  }

  if (options.showQr) {
    const orgName = org.nameEn || org.nameAr || '';
    const qrText = `${student.studentId}|${orgName}`;
    drawQr(ctx, qrText, template.geometry.qr, sx, sy, colors.text);
  }

  return canvas;
}
