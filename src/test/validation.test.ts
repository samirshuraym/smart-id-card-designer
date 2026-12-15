import { createEmptyStudent } from '../constants';
import {
  findDuplicateStudent,
  normalizeDateInput,
  normalizeStatusInput,
  validateStudent,
} from '../lib/validation';

function student(id: string, overrides: Partial<ReturnType<typeof createEmptyStudent>> = {}) {
  return { ...createEmptyStudent(), id: `internal-${id}`, studentId: id, nameEn: 'Test Student', ...overrides };
}

describe('validation', () => {
  it('finds duplicate IDs case-insensitively and ignores the edited row', () => {
    const rows = [student('AB-12'), student('CD-34')];
    expect(findDuplicateStudent(' ab-12 ', rows)).toBe(rows[0]);
    expect(findDuplicateStudent('AB-12', rows, rows[0].id)).toBeNull();
    expect(findDuplicateStudent('ZZ-99', rows)).toBeNull();
  });

  it('reports missing required fields, bad dates, and duplicate IDs', () => {
    const rows = [student('AB-12', { nameEn: 'Existing' })];
    const invalid = student('ab-12', {
      nameAr: '',
      nameEn: '',
      enrollmentDate: '2026-02-30',
      expiryDate: 'not-a-date',
    });
    const issues = validateStudent(invalid, rows);
    expect(issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining([
        'duplicateId',
        'missingName',
        'invalidEnrollmentDate',
        'invalidExpiryDate',
      ]),
    );
  });

  it('accepts empty optional dates and valid ISO dates', () => {
    const valid = student('OK-1', { enrollmentDate: '2024-02-29', expiryDate: '' });
    expect(validateStudent(valid, [])).toEqual([]);
  });

  it('normalizes Excel serial dates, Date objects, slash dates, and status aliases', () => {
    expect(normalizeDateInput(45000)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(normalizeDateInput(new Date('2026-01-05T00:00:00Z'))).toBe('2026-01-05');
    expect(normalizeDateInput('2026/1/5')).toBe('2026-01-05');
    expect(normalizeStatusInput('active')).toBe('active');
    expect(normalizeStatusInput('نشط')).toBe('active');
    expect(normalizeStatusInput('موقوف')).toBe('suspended');
    expect(normalizeStatusInput('unknown')).toBeNull();
  });
});
