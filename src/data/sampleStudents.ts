import type { Student } from '../types';
import { createId } from '../lib/utils';

const SAMPLES: Array<Omit<Student, 'id'>> = [
  {
    nameAr: 'أحمد بن محمد بن عبد الله الزهراني',
    nameEn: 'Ahmed bin Mohammed bin Abdullah Al-Zahrani',
    studentId: 'SAMPLE-001',
    department: 'Computer Science',
    course: 'BSc Information Systems',
    supervisor: 'Dr. Sarah Khan',
    enrollmentDate: '2025-09-01',
    expiryDate: '2027-09-01',
    status: 'active',
    notes: 'Removable sample row.',
  },
  {
    nameAr: 'فاطمة الزهراء عبد الرحمن',
    nameEn: 'Fatima Al-Zahraa Abdulrahman',
    studentId: 'SAMPLE-002',
    department: 'Business',
    course: 'MBA',
    supervisor: 'Prof. John Smith',
    enrollmentDate: '2026-01-15',
    expiryDate: '2026-12-31',
    status: 'active',
    notes: 'Removable sample row.',
  },
  {
    nameAr: 'مُحَمَّدُ بْنُ سُلَيْمَانَ الْمُهَنَّدِسُ',
    nameEn: 'Mohammed Sulaiman Al-Muhandis',
    studentId: 'SAMPLE-003',
    department: 'Engineering',
    course: 'PhD Structural Engineering',
    supervisor: 'Dr. Lina Haddad',
    enrollmentDate: '2024-03-10',
    expiryDate: '2026-03-10',
    status: 'expired',
    notes: 'Removable sample row with diacritics.',
  },
];

export function createSampleStudents(): Student[] {
  return SAMPLES.map((student) => ({ ...student, id: createId() }));
}

export const PREVIEW_TEST_STUDENTS: Record<'long' | 'mixed' | 'diacritics', Student> = {
  long: {
    id: 'preview-long',
    nameAr: 'عبد الرحمن بن محمد بن سلطان بن عبد العزيز آل سعود',
    nameEn: 'Abdulrahman bin Mohammed bin Sultan bin Abdulaziz Al-Saud',
    studentId: 'LONG-NAME-TEST',
    department: 'Advanced Studies and International Programs',
    course: 'Doctor of Philosophy in Applied Computer Science',
    supervisor: 'Professor Elizabeth Alexandra Montgomery',
    enrollmentDate: '2024-01-01',
    expiryDate: '2028-12-31',
    status: 'active',
    notes: '',
  },
  mixed: {
    id: 'preview-mixed',
    nameAr: 'Johnsmith أحمد工程管理 student',
    nameEn: 'Johnsmith أحمد工程管理 student',
    studentId: 'MIX-2026-AR-EN',
    department: 'قسم الحوسبة IT and Systems',
    course: ' MSc Data Science — بيانات ضخمة',
    supervisor: 'د. Nancy Smith — مشرف أكاديمي',
    enrollmentDate: '2026-02-01',
    expiryDate: '2027-02-01',
    status: 'suspended',
    notes: '',
  },
  diacritics: {
    id: 'preview-diacritics',
    nameAr: 'مُحَمَّدُ بْنُ سُلَيْمَانَ الْمُهَنَّدِسُ',
    nameEn: 'Muḥammad ibn Sulaymān al-Muhandis',
    studentId: 'DIY-001',
    department: 'الهَنْدَسَةُ الإِنْشَائِيَّةُ',
    course: 'دُكْتُورَاهُ في الْهَنْدَسَةِ',
    supervisor: 'أ.د. لَيْنَا حَدَّاد',
    enrollmentDate: '2025-05-05',
    expiryDate: '2027-05-05',
    status: 'active',
    notes: '',
  },
};
