import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import {
  CSV_HEADERS,
  IMPORT_HEADER_ALIASES,
  MAX_IMPORT_BYTES,
  REQUIRED_IMPORT_HEADERS,
} from '../constants';
import type {
  FieldKey,
  ImportIssue,
  ImportResult,
  ImportRow,
  Student,
} from '../types';
import { triggerDownload } from './download';
import { createId, normalizeStudentId } from './utils';
import {
  normalizeDateInput,
  normalizeStatusForSheet,
  validateStudent,
  type StudentIssue,
} from './validation';

type MappedField = FieldKey | 'notes';

const NORMALIZED_ALIASES: Record<string, MappedField> = Object.fromEntries(
  Object.entries(IMPORT_HEADER_ALIASES).map(([key, value]) => [normalizeHeaderKey(key), value]),
);

function normalizeHeaderKey(value: string): string {
  return value
    .replace(/^\uFEFF/, '')
    .trim()
    .toLocaleLowerCase('en-US')
    .replace(/[\s_-]+/gu, '_');
}

function mapHeader(value: string): MappedField | null {
  const normalized = normalizeHeaderKey(value);
  return NORMALIZED_ALIASES[normalized] ?? null;
}

function readAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsArrayBuffer(file);
  });
}

function rowToStudent(row: Record<string, unknown>): Student {
  const get = (field: MappedField): string => String(row[field] ?? '').trim();
  return {
    id: createId(),
    nameAr: get('nameAr'),
    nameEn: get('nameEn'),
    studentId: get('studentId'),
    department: get('department'),
    course: get('course'),
    supervisor: get('supervisor'),
    enrollmentDate: normalizeDateInput(row.enrollmentDate),
    expiryDate: normalizeDateInput(row.expiryDate),
    status: normalizeStatusForSheet(row.status || 'active'),
    notes: get('notes'),
  };
}

function mapStudentIssue(issue: StudentIssue, student: Student): ImportIssue {
  switch (issue.code) {
    case 'duplicateId':
      return { code: 'duplicateExisting', field: 'studentId', value: student.studentId };
    case 'invalidEnrollmentDate':
      return { code: 'invalidDate', field: 'enrollmentDate', value: student.enrollmentDate };
    case 'invalidExpiryDate':
      return { code: 'invalidDate', field: 'expiryDate', value: student.expiryDate };
    case 'invalidStatus':
      return { code: 'invalidStatus', field: 'status', value: String(student.status) };
    default:
      return { code: issue.code, field: issue.field, value: issue.params?.name };
  }
}

function buildRows(
  matrix: unknown[][],
  fileName: string,
  existingStudents: Student[],
): ImportResult {
  if (matrix.length === 0) {
    return {
      fileName,
      rows: [],
      detectedHeaders: [],
      missingHeaders: REQUIRED_IMPORT_HEADERS.map((field) => CSV_HEADERS[field]),
      parsedCount: 0,
    };
  }

  const headerCells = matrix[0].map((cell) => String(cell ?? ''));
  const detectedHeaders = headerCells.filter(Boolean);
  const headerMap = headerCells.map(mapHeader);
  const missingHeaders = REQUIRED_IMPORT_HEADERS.filter(
    (field) => !headerMap.includes(field),
  ).map((field) => CSV_HEADERS[field]);

  const seenIds = new Map<string, number>();
  const rows: ImportRow[] = [];

  for (let index = 1; index < matrix.length; index += 1) {
    const cells = matrix[index];
    if (cells.every((cell) => String(cell ?? '').trim() === '')) continue;

    const record: Record<string, unknown> = {};
    headerMap.forEach((field, columnIndex) => {
      if (field) record[field] = cells[columnIndex];
    });
    if (!('status' in record)) record.status = 'active';

    const student = rowToStudent(record);
    const issues = validateStudent(student, existingStudents).map((issue) =>
      mapStudentIssue(issue, student),
    );

    const normalizedId = normalizeStudentId(student.studentId);
    if (normalizedId) {
      const firstRow = seenIds.get(normalizedId);
      if (firstRow !== undefined) {
        issues.push({
          code: 'duplicateInFile',
          field: 'studentId',
          value: String(firstRow),
        });
        rows.push({
          rowNumber: index + 1,
          student,
          issues,
          duplicateOfRow: firstRow,
        });
        continue;
      }
      seenIds.set(normalizedId, index + 1);
    }

    rows.push({ rowNumber: index + 1, student, issues });
  }

  return { fileName, rows, detectedHeaders, missingHeaders, parsedCount: rows.length };
}

export function parseCsvText(
  text: string,
  fileName: string,
  existingStudents: Student[],
): ImportResult {
  const result = Papa.parse<unknown[]>(text, {
    skipEmptyLines: false,
    dynamicTyping: false,
  });
  if (result.errors.length > 0 && result.data.length === 0) {
    throw new Error('CSV parse error');
  }
  return buildRows(result.data as unknown[][], fileName, existingStudents);
}

export async function parseExcelFile(
  file: File,
  existingStudents: Student[],
): Promise<ImportResult> {
  const buffer = await readAsArrayBuffer(file);
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!firstSheet) throw new Error('Workbook has no sheets');
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(firstSheet, {
    header: 1,
    raw: true,
    defval: '',
  });
  return buildRows(matrix, file.name, existingStudents);
}

export async function parseStudentFile(
  file: File,
  existingStudents: Student[],
): Promise<ImportResult> {
  if (file.size > MAX_IMPORT_BYTES) throw new Error('File too large');
  const name = file.name.toLocaleLowerCase('en-US');
  if (name.endsWith('.xlsx')) return parseExcelFile(file, existingStudents);
  if (name.endsWith('.csv') || name.endsWith('.txt')) {
    const text = await file.text();
    return parseCsvText(text, file.name, existingStudents);
  }
  throw new Error('Unsupported file type');
}

export function exportStudentsCsv(students: Student[]): void {
  const columns = [
    CSV_HEADERS.nameAr,
    CSV_HEADERS.nameEn,
    CSV_HEADERS.studentId,
    CSV_HEADERS.department,
    CSV_HEADERS.course,
    CSV_HEADERS.supervisor,
    CSV_HEADERS.enrollmentDate,
    CSV_HEADERS.expiryDate,
    CSV_HEADERS.status,
    CSV_HEADERS.notes,
  ];
  const rows = students.map((student) => ({
    [CSV_HEADERS.nameAr]: student.nameAr,
    [CSV_HEADERS.nameEn]: student.nameEn,
    [CSV_HEADERS.studentId]: student.studentId,
    [CSV_HEADERS.department]: student.department,
    [CSV_HEADERS.course]: student.course,
    [CSV_HEADERS.supervisor]: student.supervisor,
    [CSV_HEADERS.enrollmentDate]: student.enrollmentDate,
    [CSV_HEADERS.expiryDate]: student.expiryDate,
    [CSV_HEADERS.status]: student.status,
    [CSV_HEADERS.notes]: student.notes,
  }));
  const csv = Papa.unparse({ fields: columns, data: rows });
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, 'students.csv');
}

export function downloadSampleCsv(): void {
  const columns = [
    CSV_HEADERS.nameAr,
    CSV_HEADERS.nameEn,
    CSV_HEADERS.studentId,
    CSV_HEADERS.department,
    CSV_HEADERS.course,
    CSV_HEADERS.supervisor,
    CSV_HEADERS.enrollmentDate,
    CSV_HEADERS.expiryDate,
    CSV_HEADERS.status,
    CSV_HEADERS.notes,
  ];
  const rows = [
    {
      [CSV_HEADERS.nameAr]: 'اسم الطالب',
      [CSV_HEADERS.nameEn]: 'Student Name',
      [CSV_HEADERS.studentId]: 'STU-0001',
      [CSV_HEADERS.department]: 'Department',
      [CSV_HEADERS.course]: 'Program',
      [CSV_HEADERS.supervisor]: 'Supervisor',
      [CSV_HEADERS.enrollmentDate]: '2026-01-15',
      [CSV_HEADERS.expiryDate]: '2027-01-15',
      [CSV_HEADERS.status]: 'active',
      [CSV_HEADERS.notes]: '',
    },
  ];
  const csv = Papa.unparse({ fields: columns, data: rows });
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, 'student-import-sample.csv');
}
