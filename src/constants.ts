import type {
  AppSettings,
  CardLanguageMode,
  FieldKey,
  MembershipStatus,
  OrganizationSettings,
  Student,
} from './types';

export const APP_NAME = 'Smart ID Card Designer';
export const STORAGE_KEY = 'smart-id-card-designer:v1';
export const ONBOARDING_KEY = 'smart-id-card-designer:onboarding:v1';
export const STORAGE_VERSION = 1;

export const DEFAULT_CARD_WIDTH_MM = 85.6;
export const DEFAULT_CARD_HEIGHT_MM = 54;
export const DEFAULT_DPI = 300;
export const DEFAULT_BLEED_MM = 3;

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_IMPORT_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml'] as const;

export const FIELD_KEYS: FieldKey[] = [
  'nameAr',
  'nameEn',
  'studentId',
  'department',
  'course',
  'supervisor',
  'enrollmentDate',
  'expiryDate',
  'status',
  'orgNameAr',
  'orgNameEn',
  'orgDirector',
  'orgSupervisor',
  'address',
  'phone',
  'email',
  'website',
];

export const STUDENT_STATUSES: MembershipStatus[] = ['active', 'expired', 'suspended'];

export const CARD_LANGUAGE_MODES: CardLanguageMode[] = ['ar', 'en', 'bilingual'];

export type StudentCsvKey =
  | 'nameAr'
  | 'nameEn'
  | 'studentId'
  | 'department'
  | 'course'
  | 'supervisor'
  | 'enrollmentDate'
  | 'expiryDate'
  | 'status'
  | 'notes';

export const CSV_HEADERS: Record<StudentCsvKey, string> = {
  nameAr: 'name_ar',
  nameEn: 'name_en',
  studentId: 'student_id',
  department: 'department',
  course: 'course',
  supervisor: 'supervisor',
  enrollmentDate: 'enrollment_date',
  expiryDate: 'membership_expiry_date',
  status: 'membership_status',
  notes: 'notes',
};

export const IMPORT_HEADER_ALIASES: Record<string, FieldKey | 'notes'> = {
  name_ar: 'nameAr',
  namear: 'nameAr',
  'الاسم بالعربية': 'nameAr',
  'الاسم العربي': 'nameAr',
  'الاسم': 'nameAr',
  full_name_ar: 'nameAr',
  name_en: 'nameEn',
  nameen: 'nameEn',
  name: 'nameEn',
  'full name': 'nameEn',
  full_name: 'nameEn',
  'الاسم بالإنجليزية': 'nameEn',
  'الاسم الانجليزي': 'nameEn',
  student_id: 'studentId',
  studentid: 'studentId',
  id: 'studentId',
  'رقم الطالب': 'studentId',
  'الرقم الجامعي': 'studentId',
  department: 'department',
  'القسم': 'department',
  'الكلية': 'department',
  course: 'course',
  program: 'course',
  'البرنامج': 'course',
  'الدرجة': 'course',
  supervisor: 'supervisor',
  'المشرف': 'supervisor',
  'مدير الطالب': 'supervisor',
  enrollment_date: 'enrollmentDate',
  enrollmentdate: 'enrollmentDate',
  'تاريخ التسجيل': 'enrollmentDate',
  membership_expiry_date: 'expiryDate',
  expiry_date: 'expiryDate',
  expirydate: 'expiryDate',
  'تاريخ الانتهاء': 'expiryDate',
  'تاريخ انتهاء العضوية': 'expiryDate',
  membership_status: 'status',
  status: 'status',
  'الحالة': 'status',
  'حالة العضوية': 'status',
  notes: 'notes',
  'ملاحظات': 'notes',
};

export const REQUIRED_IMPORT_HEADERS: StudentCsvKey[] = ['studentId'];

export function createEmptyOrganization(): OrganizationSettings {
  return {
    nameAr: '',
    nameEn: '',
    logo: null,
    directorName: '',
    supervisorName: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    signature: null,
    stamp: null,
    primaryColor: '#1D4E89',
    secondaryColor: '#D4A437',
    interfaceLang: 'en',
    cardLangMode: 'bilingual',
  };
}

export function createEmptyStudent(): Student {
  return {
    id: '',
    nameAr: '',
    nameEn: '',
    studentId: '',
    department: '',
    course: '',
    supervisor: '',
    enrollmentDate: '',
    expiryDate: '',
    status: 'active',
    notes: '',
  };
}

export function createDefaultSettings(): AppSettings {
  return {
    remember: false,
    privacyAccepted: false,
    setupComplete: false,
    lastImport: null,
    designer: {
      templateId: 'modern-academic',
      orientation: 'landscape',
      widthMm: DEFAULT_CARD_WIDTH_MM,
      heightMm: DEFAULT_CARD_HEIGHT_MM,
      showQr: false,
      bleedMm: 0,
      cropMarks: false,
      selectedStudentId: null,
      selectedStudentIds: [],
    },
  };
}
