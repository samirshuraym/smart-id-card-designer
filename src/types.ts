export type InterfaceLanguage = 'ar' | 'en';
export type CardLanguageMode = 'ar' | 'en' | 'bilingual';
export type MembershipStatus = 'active' | 'expired' | 'suspended';
export type Orientation = 'portrait' | 'landscape';
export type TextAlign = 'start' | 'center' | 'end';
export type FontChoice = 'arabic' | 'latin' | 'auto';

export type FieldKey =
  | 'nameAr'
  | 'nameEn'
  | 'studentId'
  | 'department'
  | 'course'
  | 'supervisor'
  | 'enrollmentDate'
  | 'expiryDate'
  | 'status'
  | 'orgNameAr'
  | 'orgNameEn'
  | 'orgDirector'
  | 'orgSupervisor'
  | 'address'
  | 'phone'
  | 'email'
  | 'website';

export interface ImageAsset {
  dataUrl: string;
  name: string;
  type: string;
  size: number;
}

export interface OrganizationSettings {
  nameAr: string;
  nameEn: string;
  logo: ImageAsset | null;
  directorName: string;
  supervisorName: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  signature: ImageAsset | null;
  stamp: ImageAsset | null;
  primaryColor: string;
  secondaryColor: string;
  interfaceLang: InterfaceLanguage;
  cardLangMode: CardLanguageMode;
}

export interface Student {
  id: string;
  nameAr: string;
  nameEn: string;
  studentId: string;
  department: string;
  course: string;
  supervisor: string;
  enrollmentDate: string;
  expiryDate: string;
  status: MembershipStatus;
  notes: string;
}

export interface TextFieldStyle {
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
  color: string;
  align: TextAlign;
  weight: number;
  visible: boolean;
  maxLines: 1 | 2;
  font: FontChoice;
  labelAr: string;
  labelEn: string;
  showLabel: boolean;
}

export interface ImageBox {
  x: number;
  y: number;
  w: number;
  h: number;
  visible: boolean;
}

export type DecorativeStyle =
  | 'modern'
  | 'luxury'
  | 'navy'
  | 'minimal'
  | 'geometric'
  | 'colorful';

export interface CardGeometry {
  background: string;
  surface: string;
  accent: string;
  secondaryAccent: string;
  text: string;
  mutedText: string;
  border: string;
  useBrand: boolean;
  logo: ImageBox;
  signature: ImageBox;
  stamp: ImageBox;
  qr: ImageBox;
  fields: Record<FieldKey, TextFieldStyle>;
  decorative: DecorativeStyle;
  backgroundImage?: string;
}

export interface CardTemplate {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  widthMm: number;
  heightMm: number;
  orientation: Orientation;
  isCustom: boolean;
  basedOn?: string;
  geometry: CardGeometry;
}

export interface DesignerSettings {
  templateId: string;
  orientation: Orientation;
  widthMm: number;
  heightMm: number;
  showQr: boolean;
  bleedMm: number;
  cropMarks: boolean;
  selectedStudentId: string | null;
  selectedStudentIds: string[];
}

export interface AppSettings {
  remember: boolean;
  privacyAccepted: boolean;
  setupComplete: boolean;
  lastImport: string | null;
  designer: DesignerSettings;
}

export interface PersistedState {
  version: number;
  settings: AppSettings;
  org: OrganizationSettings;
  students: Student[];
  templates: CardTemplate[];
}

export type ImportErrorCode =
  | 'missingStudentId'
  | 'missingName'
  | 'invalidDate'
  | 'invalidStatus'
  | 'duplicateInFile'
  | 'duplicateExisting'
  | 'missingHeader';

export interface ImportIssue {
  code: ImportErrorCode;
  field: string;
  value?: string;
}

export interface ImportRow {
  rowNumber: number;
  student: Student;
  issues: ImportIssue[];
  duplicateOfRow?: number;
}

export interface ImportResult {
  fileName: string;
  rows: ImportRow[];
  detectedHeaders: string[];
  missingHeaders: string[];
  parsedCount: number;
}

export type DownloadFormat = 'png' | 'pdf';
