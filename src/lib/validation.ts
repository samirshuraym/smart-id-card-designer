import type { MembershipStatus, Student } from '../types';
import { isValidIsoDate, normalizeStudentId } from './utils';

export type StudentIssueCode =
  | 'missingStudentId'
  | 'missingName'
  | 'invalidEnrollmentDate'
  | 'invalidExpiryDate'
  | 'invalidStatus'
  | 'duplicateId';

export interface StudentIssue {
  field: keyof Student;
  code: StudentIssueCode;
  params?: Record<string, string>;
}

export function findDuplicateStudent(
  studentId: string,
  students: Student[],
  excludeInternalId?: string,
): Student | null {
  const normalized = normalizeStudentId(studentId);
  if (!normalized) return null;
  return (
    students.find(
      (student) =>
        student.id !== excludeInternalId &&
        normalizeStudentId(student.studentId) === normalized,
    ) ?? null
  );
}

export function validateStudent(
  student: Student,
  students: Student[],
  excludeInternalId?: string,
): StudentIssue[] {
  const issues: StudentIssue[] = [];

  if (!student.studentId.trim()) {
    issues.push({ field: 'studentId', code: 'missingStudentId' });
  } else {
    const duplicate = findDuplicateStudent(student.studentId, students, excludeInternalId);
    if (duplicate) {
      issues.push({
        field: 'studentId',
        code: 'duplicateId',
        params: {
          name: duplicate.nameEn || duplicate.nameAr || duplicate.studentId,
        },
      });
    }
  }

  if (!student.nameAr.trim() && !student.nameEn.trim()) {
    issues.push({ field: 'nameEn', code: 'missingName' });
  }

  if (!isValidIsoDate(student.enrollmentDate)) {
    issues.push({ field: 'enrollmentDate', code: 'invalidEnrollmentDate' });
  }
  if (!isValidIsoDate(student.expiryDate)) {
    issues.push({ field: 'expiryDate', code: 'invalidExpiryDate' });
  }
  if (student.status !== 'active' && student.status !== 'expired' && student.status !== 'suspended') {
    issues.push({ field: 'status', code: 'invalidStatus' });
  }

  return issues;
}

const STATUS_ALIASES: Record<string, MembershipStatus> = {
  active: 'active',
  activear: 'active',
  نشط: 'active',
  expired: 'expired',
  expiredar: 'expired',
  منتهي: 'expired',
  suspended: 'suspended',
  suspendedar: 'suspended',
  موقوف: 'suspended',
  معلق: 'suspended',
};

export function normalizeStatusInput(value: unknown): MembershipStatus | null {
  const raw = String(value ?? '').trim().toLocaleLowerCase('en-US');
  return STATUS_ALIASES[raw] ?? null;
}

export function normalizeDateInput(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return '';
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    const excelEpoch = Date.UTC(1899, 11, 30);
    const date = new Date(excelEpoch + value * 24 * 60 * 60 * 1000);
    return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
  }
  const text = String(value).trim();
  const slashIso = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(text);
  if (slashIso) {
    return `${slashIso[1]}-${slashIso[2].padStart(2, '0')}-${slashIso[3].padStart(2, '0')}`;
  }
  return text;
}

export function normalizeStatusForSheet(value: unknown): MembershipStatus {
  const raw = String(value ?? '').trim();
  if (!raw) return 'active';
  // Keep unrecognized values so import validation can report them per row.
  return (normalizeStatusInput(raw) ?? raw) as MembershipStatus;
}
