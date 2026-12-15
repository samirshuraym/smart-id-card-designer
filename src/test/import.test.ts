import * as XLSX from 'xlsx';
import { createEmptyStudent } from '../constants';
import { parseCsvText, parseExcelFile } from '../lib/import';

const existing = {
  ...createEmptyStudent(),
  id: 'internal-old',
  studentId: 'OLD-1',
  nameEn: 'Old Student',
};

const CSV = [
  'student_id,name_ar,name_en,department,enrollment_date,membership_expiry_date,membership_status',
  'NEW-1,أحمد أحمد,Ahmed Ahmed,Science,2026-01-01,2027-01-01,active',
  'NEW-2,,,Science,2026-01-01,2027-01-01,active',
  'new-1,مكرر,Duplicate,Science,2026-01-01,2027-01-01,active',
  'NEW-4,تاريخ خطأ,Bad Date,Science,2026-13-01,2027-01-01,active',
  'OLD-1,موجود,Existing,Science,2026-01-01,2027-01-01,unknown',
].join('\n');

describe('student import', () => {
  it('reports exact CSV row numbers and row-level reasons', () => {
    const result = parseCsvText(CSV, 'students.csv', [existing]);
    expect(result.detectedHeaders).toContain('student_id');
    expect(result.rows.map((row) => row.rowNumber)).toEqual([2, 3, 4, 5, 6]);

    expect(result.rows[0].issues).toEqual([]);
    expect(result.rows[0].student.nameAr).toBe('أحمد أحمد');

    expect(result.rows[1].issues.map((issue) => issue.code)).toContain('missingName');

    expect(result.rows[2].issues.map((issue) => issue.code)).toContain('duplicateInFile');
    expect(result.rows[2].duplicateOfRow).toBe(2);

    expect(result.rows[3].issues.map((issue) => issue.code)).toContain('invalidDate');

    const sixth = result.rows[4].issues.map((issue) => issue.code);
    expect(sixth).toContain('duplicateExisting');
    expect(sixth).toContain('invalidStatus');
  });

  it('parses Arabic headers and Excel workbooks', async () => {
    const rows = [
      ['رقم الطالب', 'الاسم بالعربية', 'حالة العضوية', 'تاريخ التسجيل'],
      ['XLS-1', 'محمد محمد', 'نشط', 45000],
    ];
    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
    const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    const file = new File([buffer], 'students.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const result = await parseExcelFile(file, []);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].student.nameAr).toBe('محمد محمد');
    expect(result.rows[0].student.status).toBe('active');
    expect(result.rows[0].issues).toEqual([]);
  });
});
