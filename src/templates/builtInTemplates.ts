import { DEFAULT_CARD_HEIGHT_MM, DEFAULT_CARD_WIDTH_MM, FIELD_KEYS } from '../constants';
import type {
  CardGeometry,
  CardTemplate,
  DecorativeStyle,
  FieldKey,
  ImageBox,
  TextFieldStyle,
} from '../types';

const FIELD_LABELS: Record<FieldKey, { ar: string; en: string }> = {
  nameAr: { ar: 'الاسم', en: 'Name' },
  nameEn: { ar: 'الاسم', en: 'Name' },
  studentId: { ar: 'رقم الطالب', en: 'Student ID' },
  department: { ar: 'القسم', en: 'Department' },
  course: { ar: 'البرنامج', en: 'Program' },
  supervisor: { ar: 'المشرف', en: 'Supervisor' },
  enrollmentDate: { ar: 'التسجيل', en: 'Enrolled' },
  expiryDate: { ar: 'الانتهاء', en: 'Expires' },
  status: { ar: 'الحالة', en: 'Status' },
  orgNameAr: { ar: '', en: '' },
  orgNameEn: { ar: '', en: '' },
  orgDirector: { ar: 'المدير', en: 'Director' },
  orgSupervisor: { ar: 'المشرف', en: 'Supervisor' },
  address: { ar: '', en: '' },
  phone: { ar: '', en: '' },
  email: { ar: '', en: '' },
  website: { ar: '', en: '' },
};

type StyleOverrides = Partial<Record<FieldKey, Partial<TextFieldStyle>>>;

interface Boxes {
  logo?: ImageBox;
  signature?: ImageBox;
  stamp?: ImageBox;
  qr?: ImageBox;
}

function box(x: number, y: number, w: number, h: number, visible = true): ImageBox {
  return { x, y, w, h, visible };
}

function baseStyle(key: FieldKey): TextFieldStyle {
  return {
    x: 2,
    y: 2,
    w: 20,
    h: 5,
    fontSize: 3,
    color: '#17243B',
    align: 'start',
    weight: 400,
    visible: false,
    maxLines: 1,
    font: 'auto',
    labelAr: FIELD_LABELS[key].ar,
    labelEn: FIELD_LABELS[key].en,
    showLabel: false,
  };
}

function styles(overrides: StyleOverrides): Record<FieldKey, TextFieldStyle> {
  const result = {} as Record<FieldKey, TextFieldStyle>;
  for (const key of FIELD_KEYS) {
    result[key] = { ...baseStyle(key), ...(overrides[key] ?? {}) };
  }
  return result;
}

function geometry(
  decorative: DecorativeStyle,
  colors: Omit<CardGeometry, 'fields' | 'logo' | 'signature' | 'stamp' | 'qr' | 'decorative'>,
  overrides: StyleOverrides,
  boxes: Boxes = {},
): CardGeometry {
  return {
    ...colors,
    decorative,
    fields: styles(overrides),
    logo: boxes.logo ?? box(3, 3, 12, 10),
    signature: boxes.signature ?? box(42, 47, 14, 5),
    stamp: boxes.stamp ?? box(58, 46, 10, 7),
    qr: boxes.qr ?? box(74, 32, 9, 9),
  };
}

function template(
  id: string,
  names: { en: string; ar: string; descEn: string; descAr: string },
  cardGeometry: CardGeometry,
): CardTemplate {
  return {
    id,
    name: names.en,
    nameAr: names.ar,
    description: names.descEn,
    descriptionAr: names.descAr,
    widthMm: DEFAULT_CARD_WIDTH_MM,
    heightMm: DEFAULT_CARD_HEIGHT_MM,
    orientation: 'landscape',
    isCustom: false,
    geometry: cardGeometry,
  };
}

export const builtInTemplates: CardTemplate[] = [
  template(
    'modern-academic',
    {
      en: 'Modern Academic',
      ar: 'أكاديمي حديث',
      descEn: 'Clean white layout with a strong brand header.',
      descAr: 'تخطيط أبيض نظيف مع رأس علامة تجارية قوي.',
    },
    geometry(
      'modern',
      {
        background: '#FFFFFF',
        surface: '#FFFFFF',
        accent: '#1D4E89',
        secondaryAccent: '#D4A437',
        text: '#17243B',
        mutedText: '#5A6B85',
        border: '#D8E0EA',
        useBrand: true,
      },
      {
        orgNameAr: { x: 19, y: 3, w: 36, h: 6, fontSize: 4.4, weight: 700, visible: true, font: 'arabic', color: '#17243B' },
        orgNameEn: { x: 19, y: 9, w: 36, h: 4, fontSize: 2.9, visible: true, font: 'latin', color: '#5A6B85' },
        orgDirector: { x: 57, y: 3, w: 25, h: 4, fontSize: 2.5, visible: true, align: 'end', color: '#5A6B85' },
        orgSupervisor: { x: 57, y: 8, w: 25, h: 4, fontSize: 2.5, visible: true, align: 'end', color: '#5A6B85' },
        nameAr: { x: 3, y: 19, w: 49, h: 8, fontSize: 5.4, weight: 700, visible: true, font: 'arabic', color: '#17243B', maxLines: 2 },
        nameEn: { x: 3, y: 27, w: 49, h: 6, fontSize: 3.5, visible: true, font: 'latin', color: '#5A6B85', maxLines: 2 },
        studentId: { x: 55, y: 20, w: 27, h: 7, fontSize: 4.8, weight: 700, visible: true, align: 'end', font: 'latin' },
        department: { x: 3, y: 35, w: 25, h: 5, fontSize: 3, visible: true },
        course: { x: 30, y: 35, w: 25, h: 5, fontSize: 3, visible: true },
        supervisor: { x: 57, y: 35, w: 25, h: 5, fontSize: 3, visible: true, align: 'end' },
        enrollmentDate: { x: 3, y: 41, w: 25, h: 5, fontSize: 2.8, visible: true, font: 'latin' },
        expiryDate: { x: 30, y: 41, w: 25, h: 5, fontSize: 2.8, visible: true, font: 'latin' },
        status: { x: 57, y: 41, w: 25, h: 5, fontSize: 2.8, visible: true, align: 'end' },
        address: { x: 3, y: 48, w: 48, h: 4, fontSize: 2.2, visible: true, color: '#5A6B85', maxLines: 2 },
        phone: { x: 53, y: 48, w: 29, h: 4, fontSize: 2.2, visible: true, align: 'end', color: '#5A6B85', font: 'latin' },
      },
      { logo: box(3, 3, 14, 12), qr: box(74, 31, 9, 9) },
    ),
  ),

  template(
    'luxury-emerald',
    {
      en: 'Luxury Emerald and Gold',
      ar: 'زمردي فاخر بذهبي',
      descEn: 'Deep emerald card with gold rules and centered details.',
      descAr: 'بطاقة زمردية داكنة بخطوط ذهبية وتفاصيل متمركزة.',
    },
    geometry(
      'luxury',
      {
        background: '#08251F',
        surface: '#0F3A32',
        accent: '#C9A227',
        secondaryAccent: '#E6C666',
        text: '#F7F2E4',
        mutedText: '#CFC7B2',
        border: '#C9A227',
        useBrand: false,
      },
      {
        orgNameAr: { x: 10, y: 13, w: 66, h: 6, fontSize: 4.5, weight: 700, visible: true, align: 'center', font: 'arabic', color: '#E6C666' },
        orgNameEn: { x: 10, y: 19, w: 66, h: 4, fontSize: 2.8, visible: true, align: 'center', font: 'latin', color: '#CFC7B2' },
        nameAr: { x: 9, y: 26, w: 68, h: 8, fontSize: 5.8, weight: 700, visible: true, align: 'center', font: 'arabic', color: '#F7F2E4', maxLines: 2 },
        nameEn: { x: 9, y: 33, w: 68, h: 5, fontSize: 3.2, visible: true, align: 'center', font: 'latin', color: '#E6C666', maxLines: 2 },
        studentId: { x: 11, y: 40, w: 30, h: 5, fontSize: 4, weight: 700, visible: true, font: 'latin', color: '#F7F2E4' },
        status: { x: 45, y: 40, w: 30, h: 5, fontSize: 3.2, visible: true, align: 'end', color: '#E6C666' },
        department: { x: 11, y: 45, w: 30, h: 4, fontSize: 2.7, visible: true, color: '#CFC7B2' },
        course: { x: 45, y: 45, w: 30, h: 4, fontSize: 2.7, visible: true, align: 'end', color: '#CFC7B2' },
        address: { x: 11, y: 50, w: 48, h: 3, fontSize: 2, visible: true, color: '#CFC7B2', maxLines: 1 },
        phone: { x: 60, y: 50, w: 25, h: 3, fontSize: 2, visible: true, align: 'end', color: '#CFC7B2', font: 'latin' },
      },
      { logo: box(36, 3, 13, 10), qr: box(75, 3, 8, 8), signature: box(40, 47, 12, 5), stamp: box(54, 46, 9, 7) },
    ),
  ),

  template(
    'navy-professional',
    {
      en: 'Navy Blue Professional',
      ar: 'كحلي مهني',
      descEn: 'Structured navy and white layout for institutions.',
      descAr: 'تخطيط منظم بالكحلي والأبيض للمؤسسات.',
    },
    geometry(
      'navy',
      {
        background: '#F5F8FC',
        surface: '#FFFFFF',
        accent: '#123A63',
        secondaryAccent: '#5B8DEF',
        text: '#102439',
        mutedText: '#5C7188',
        border: '#CBD8E6',
        useBrand: true,
      },
      {
        orgNameAr: { x: 17, y: 3, w: 40, h: 6, fontSize: 4.1, weight: 700, visible: true, font: 'arabic', color: '#FFFFFF' },
        orgNameEn: { x: 17, y: 9, w: 40, h: 4, fontSize: 2.8, visible: true, font: 'latin', color: '#D7E6FA' },
        orgDirector: { x: 59, y: 3, w: 23, h: 4, fontSize: 2.4, visible: true, align: 'end', color: '#D7E6FA' },
        orgSupervisor: { x: 59, y: 8, w: 23, h: 4, fontSize: 2.4, visible: true, align: 'end', color: '#D7E6FA' },
        nameAr: { x: 3, y: 19, w: 52, h: 8, fontSize: 5.2, weight: 700, visible: true, font: 'arabic', maxLines: 2 },
        nameEn: { x: 3, y: 26, w: 52, h: 5, fontSize: 3.3, visible: true, font: 'latin', color: '#5C7188', maxLines: 2 },
        studentId: { x: 57, y: 19, w: 26, h: 8, fontSize: 4.8, weight: 700, visible: true, align: 'end', font: 'latin', color: '#123A63' },
        department: { x: 3, y: 34, w: 26, h: 5, fontSize: 2.9, visible: true },
        course: { x: 3, y: 40, w: 26, h: 5, fontSize: 2.9, visible: true },
        supervisor: { x: 3, y: 46, w: 26, h: 5, fontSize: 2.9, visible: true },
        enrollmentDate: { x: 31, y: 34, w: 22, h: 5, fontSize: 2.8, visible: true, font: 'latin' },
        expiryDate: { x: 31, y: 40, w: 22, h: 5, fontSize: 2.8, visible: true, font: 'latin' },
        status: { x: 31, y: 46, w: 22, h: 5, fontSize: 2.8, visible: true },
        address: { x: 56, y: 45, w: 26, h: 5, fontSize: 2.1, visible: true, color: '#5C7188', maxLines: 2 },
        phone: { x: 56, y: 50, w: 26, h: 3, fontSize: 2.1, visible: true, align: 'end', color: '#5C7188', font: 'latin' },
      },
      { logo: box(3, 3, 12, 10), qr: box(74, 33, 9, 9), signature: box(43, 48, 12, 4), stamp: box(57, 47, 9, 6) },
    ),
  ),

  template(
    'minimal-white',
    {
      en: 'Minimal White',
      ar: 'أبيض بسيط',
      descEn: 'Light, quiet layout with fine separators.',
      descAr: 'تخطيط خفيف وفاصل دقيقة.',
    },
    geometry(
      'minimal',
      {
        background: '#FFFFFF',
        surface: '#FFFFFF',
        accent: '#1D4E89',
        secondaryAccent: '#9CA3AF',
        text: '#111827',
        mutedText: '#6B7280',
        border: '#E5E7EB',
        useBrand: true,
      },
      {
        orgNameAr: { x: 15, y: 3, w: 40, h: 6, fontSize: 4, weight: 600, visible: true, font: 'arabic' },
        orgNameEn: { x: 15, y: 9, w: 40, h: 4, fontSize: 2.7, visible: true, font: 'latin', color: '#6B7280' },
        orgDirector: { x: 57, y: 3, w: 25, h: 4, fontSize: 2.3, visible: true, align: 'end', color: '#6B7280' },
        orgSupervisor: { x: 57, y: 8, w: 25, h: 4, fontSize: 2.3, visible: true, align: 'end', color: '#6B7280' },
        nameAr: { x: 3, y: 19, w: 58, h: 8, fontSize: 5.5, weight: 600, visible: true, font: 'arabic', maxLines: 2 },
        nameEn: { x: 3, y: 26, w: 58, h: 5, fontSize: 3.2, visible: true, font: 'latin', color: '#6B7280', maxLines: 2 },
        studentId: { x: 63, y: 19, w: 20, h: 8, fontSize: 4.6, weight: 700, visible: true, align: 'end', font: 'latin' },
        department: { x: 3, y: 35, w: 28, h: 5, fontSize: 2.8, visible: true },
        course: { x: 33, y: 35, w: 28, h: 5, fontSize: 2.8, visible: true },
        supervisor: { x: 3, y: 41, w: 28, h: 5, fontSize: 2.8, visible: true },
        enrollmentDate: { x: 33, y: 41, w: 28, h: 5, fontSize: 2.7, visible: true, font: 'latin' },
        expiryDate: { x: 3, y: 47, w: 28, h: 5, fontSize: 2.7, visible: true, font: 'latin' },
        status: { x: 33, y: 47, w: 28, h: 5, fontSize: 2.7, visible: true },
        address: { x: 3, y: 51, w: 50, h: 2.5, fontSize: 1.9, visible: true, color: '#6B7280' },
        phone: { x: 55, y: 51, w: 27, h: 2.5, fontSize: 1.9, visible: true, align: 'end', color: '#6B7280', font: 'latin' },
      },
      { logo: box(3, 3, 10, 9), qr: box(72, 33, 11, 11), signature: box(42, 49, 13, 4), stamp: box(57, 48, 9, 6) },
    ),
  ),

  template(
    'islamic-geometric',
    {
      en: 'Islamic Geometric',
      ar: 'هندسي إسلامي',
      descEn: 'Code-drawn geometric pattern with refined typography.',
      descAr: 'نقش هندسي مرسوم بالكود مع خطوط أنيقة.',
    },
    geometry(
      'geometric',
      {
        background: '#F8F4E9',
        surface: '#FFFFFF',
        accent: '#0E6A5B',
        secondaryAccent: '#C89B3C',
        text: '#173B34',
        mutedText: '#5C7068',
        border: '#C89B3C',
        useBrand: false,
      },
      {
        orgNameAr: { x: 16, y: 3, w: 38, h: 6, fontSize: 4, weight: 700, visible: true, font: 'arabic' },
        orgNameEn: { x: 16, y: 9, w: 38, h: 4, fontSize: 2.7, visible: true, font: 'latin', color: '#5C7068' },
        orgDirector: { x: 56, y: 3, w: 26, h: 4, fontSize: 2.3, visible: true, align: 'end', color: '#5C7068' },
        orgSupervisor: { x: 56, y: 8, w: 26, h: 4, fontSize: 2.3, visible: true, align: 'end', color: '#5C7068' },
        nameAr: { x: 3, y: 18, w: 50, h: 8, fontSize: 5.3, weight: 700, visible: true, font: 'arabic', maxLines: 2 },
        nameEn: { x: 3, y: 25, w: 50, h: 5, fontSize: 3.2, visible: true, font: 'latin', color: '#5C7068', maxLines: 2 },
        studentId: { x: 55, y: 18, w: 12, h: 8, fontSize: 4, weight: 700, visible: true, align: 'center', font: 'latin' },
        department: { x: 3, y: 33, w: 31, h: 5, fontSize: 2.8, visible: true },
        course: { x: 36, y: 33, w: 31, h: 5, fontSize: 2.8, visible: true },
        supervisor: { x: 3, y: 39, w: 31, h: 5, fontSize: 2.8, visible: true },
        enrollmentDate: { x: 36, y: 39, w: 31, h: 5, fontSize: 2.7, visible: true, font: 'latin' },
        expiryDate: { x: 3, y: 45, w: 31, h: 5, fontSize: 2.7, visible: true, font: 'latin' },
        status: { x: 36, y: 45, w: 31, h: 5, fontSize: 2.7, visible: true },
        address: { x: 3, y: 51, w: 62, h: 2.5, fontSize: 1.9, visible: true, color: '#5C7068' },
      },
      { logo: box(3, 3, 11, 10), qr: box(73, 15, 10, 10), signature: box(39, 49, 12, 4), stamp: box(53, 48, 9, 6) },
    ),
  ),

  template(
    'modern-colorful',
    {
      en: 'Modern Colorful',
      ar: 'ملون حديث',
      descEn: 'Bold brand blocks with a contemporary feel.',
      descAr: 'كتل ألوان جريئة بأسلوب معاصر.',
    },
    geometry(
      'colorful',
      {
        background: '#FFFFFF',
        surface: '#F6F8FC',
        accent: '#1D4E89',
        secondaryAccent: '#D4A437',
        text: '#162032',
        mutedText: '#5D6B82',
        border: '#E3E8F0',
        useBrand: true,
      },
      {
        orgNameAr: { x: 27, y: 4, w: 38, h: 6, fontSize: 4, weight: 700, visible: true, font: 'arabic' },
        orgNameEn: { x: 27, y: 10, w: 38, h: 4, fontSize: 2.7, visible: true, font: 'latin', color: '#5D6B82' },
        orgDirector: { x: 66, y: 4, w: 16, h: 4, fontSize: 2.2, visible: true, align: 'end', color: '#5D6B82' },
        orgSupervisor: { x: 66, y: 9, w: 16, h: 4, fontSize: 2.2, visible: true, align: 'end', color: '#5D6B82' },
        nameAr: { x: 27, y: 19, w: 40, h: 8, fontSize: 5.1, weight: 700, visible: true, font: 'arabic', maxLines: 2 },
        nameEn: { x: 27, y: 26, w: 40, h: 5, fontSize: 3.2, visible: true, font: 'latin', color: '#5D6B82', maxLines: 2 },
        studentId: { x: 68, y: 19, w: 14, h: 8, fontSize: 4.2, weight: 700, visible: true, align: 'center', font: 'latin' },
        department: { x: 27, y: 34, w: 26, h: 5, fontSize: 2.8, visible: true },
        course: { x: 55, y: 34, w: 27, h: 5, fontSize: 2.8, visible: true },
        supervisor: { x: 27, y: 40, w: 26, h: 5, fontSize: 2.8, visible: true },
        enrollmentDate: { x: 55, y: 40, w: 27, h: 5, fontSize: 2.7, visible: true, font: 'latin' },
        expiryDate: { x: 27, y: 46, w: 26, h: 5, fontSize: 2.7, visible: true, font: 'latin' },
        status: { x: 55, y: 46, w: 27, h: 5, fontSize: 2.7, visible: true },
        address: { x: 27, y: 51, w: 40, h: 2.5, fontSize: 1.9, visible: true, color: '#5D6B82' },
        phone: { x: 68, y: 51, w: 14, h: 2.5, fontSize: 1.9, visible: true, align: 'end', color: '#5D6B82', font: 'latin' },
      },
      { logo: box(3, 3, 14, 11), qr: box(70, 40, 12, 12), signature: box(42, 49, 13, 4), stamp: box(56, 48, 9, 6) },
    ),
  ),
];

export function getBuiltInTemplate(id: string): CardTemplate | null {
  return builtInTemplates.find((item) => item.id === id) ?? null;
}
