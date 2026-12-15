import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES } from '../constants';
import type { ImageAsset } from '../types';

const ALLOWED_SVG_TAGS = new Set([
  'svg',
  'g',
  'defs',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'linearGradient',
  'radialGradient',
  'stop',
  'clipPath',
  'mask',
  'pattern',
  'title',
  'desc',
  'text',
  'tspan',
  'use',
]);

const ALLOWED_SVG_ATTRS = new Set([
  'xmlns',
  'xmlns:xlink',
  'viewBox',
  'width',
  'height',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'd',
  'points',
  'transform',
  'opacity',
  'fill',
  'fill-opacity',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'gradientUnits',
  'gradientTransform',
  'fx',
  'fy',
  'offset',
  'stop-color',
  'stop-opacity',
  'id',
  'class',
  'preserveAspectRatio',
  'clip-path',
  'mask',
  'href',
  'xlink:href',
  'style',
  'text-anchor',
  'font-family',
  'font-size',
  'font-weight',
]);

function safeCss(value: string): string {
  return value
    .replace(/@import[^;]*;?/gi, '')
    .replace(/@font-face\s*\{[^}]*\}/gi, '')
    .replace(/expression\s*\(/gi, '')
    .replace(/url\(\s*(?!['"]?#|['"]?data:image\/(?:png|jpe?g|gif|webp);)[^)]*\)/gi, '');
}

function safeReference(value: string): boolean {
  const trimmed = value.trim();
  return (
    trimmed.startsWith('#') ||
    /^data:image\/(?:png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)
  );
}

export function sanitizeSvg(source: string): string | null {
  const doc = new DOMParser().parseFromString(source, 'image/svg+xml');
  if (doc.querySelector('parsererror')) return null;
  const root = doc.documentElement;
  if (root.localName.toLowerCase() !== 'svg') return null;

  const walk = (element: Element): void => {
    for (const child of Array.from(element.children)) {
      if (!ALLOWED_SVG_TAGS.has(child.localName)) {
        child.remove();
        continue;
      }
      walk(child);
    }
    for (const attr of Array.from(element.attributes)) {
      const name = attr.name;
      if (!ALLOWED_SVG_ATTRS.has(name)) {
        element.removeAttribute(name);
        continue;
      }
      const value = attr.value;
      if (name === 'style') {
        element.setAttribute(name, safeCss(value));
      } else if (name === 'href' || name === 'xlink:href') {
        if (!safeReference(value)) element.removeAttribute(name);
      } else if (/(url\(|@import|javascript:|expression\()/i.test(value)) {
        element.removeAttribute(name);
      }
    }
  };
  walk(root);
  root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  return new XMLSerializer().serializeToString(root);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export async function readImageFile(file: File): Promise<ImageAsset> {
  const type = file.type || '';
  if (!ACCEPTED_IMAGE_TYPES.includes(type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    throw new Error('Unsupported image type');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image too large');
  }
  if (type === 'image/svg+xml') {
    const text = await file.text();
    const cleaned = sanitizeSvg(text);
    if (!cleaned) throw new Error('Invalid SVG');
    return {
      dataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleaned)}`,
      name: file.name,
      type,
      size: file.size,
    };
  }
  const dataUrl = await readAsDataUrl(file);
  return { dataUrl, name: file.name, type, size: file.size };
}
