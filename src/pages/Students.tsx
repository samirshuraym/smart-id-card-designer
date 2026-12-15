import { useMemo, useState } from 'react';
import { createSampleStudents } from '../data/sampleStudents';
import { STUDENT_STATUSES } from '../constants';
import { useApp, useI18n } from '../context/AppContext';
import { exportStudentsCsv } from '../lib/import';
import { normalizeStudentId } from '../lib/utils';
import type { MembershipStatus, Student } from '../types';
import type { TranslationKey } from '../i18n/translations';
import { ImportPanel } from '../components/ImportPanel';
import { StudentForm } from '../components/StudentForm';
import { ConfirmDialog, PageHeader } from '../components/ui';

const PAGE_SIZE = 50;

export function Students(): JSX.Element {
  const {
    students,
    settings,
    addStudent,
    updateStudent,
    deleteStudent,
    importStudents,
    setSelectedStudentIds,
    notify,
  } = useApp();
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MembershipStatus>('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [showImport, setShowImport] = useState(false);

  const departments = useMemo(
    () => Array.from(new Set(students.map((student) => student.department.trim()).filter(Boolean))).sort(),
    [students],
  );

  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase('en-US');
    return students.filter((student) => {
      if (statusFilter !== 'all' && student.status !== statusFilter) return false;
      if (departmentFilter !== 'all' && student.department !== departmentFilter) return false;
      if (!needle) return true;
      return [student.nameAr, student.nameEn, student.studentId, student.department, student.course]
        .some((value) => value.toLocaleLowerCase('en-US').includes(needle));
    });
  }, [students, search, statusFilter, departmentFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const selected = new Set(settings.designer.selectedStudentIds);

  const toggleSelected = (id: string): void => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedStudentIds(Array.from(next));
  };

  const toggleVisible = (): void => {
    const next = new Set(selected);
    const allSelected = visible.every((student) => next.has(student.id));
    for (const student of visible) {
      if (allSelected) next.delete(student.id);
      else next.add(student.id);
    }
    setSelectedStudentIds(Array.from(next));
  };

  const saveStudent = (student: Student): void => {
    if (editing) updateStudent(student);
    else addStudent(student);
    setFormOpen(false);
    setEditing(null);
    notify(t('common.saved'), 'success');
  };

  const loadSamples = (): void => {
    const existing = new Set(students.map((student) => normalizeStudentId(student.studentId)));
    const additions = createSampleStudents().filter((student) => !existing.has(normalizeStudentId(student.studentId)));
    additions.forEach((student) => addStudent(student));
    notify(t('students.sampleLoaded'), 'success');
  };

  return (
    <div className="page">
      <PageHeader
        title={t('students.title')}
        subtitle={t('students.subtitle')}
        actions={
          <>
            <button type="button" className="button ghost" onClick={() => setShowImport((value) => !value)}>
              {t('common.import')}
            </button>
            <button type="button" className="button ghost" onClick={() => exportStudentsCsv(students)} disabled={students.length === 0}>
              {t('students.exportCsv')}
            </button>
            <button
              type="button"
              className="button primary"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              {t('students.add')}
            </button>
          </>
        }
      />

      {showImport ? (
        <ImportPanel
          onImported={(rows, fileName) => {
            const count = importStudents(rows, fileName);
            notify(t('import.imported', { count }), 'success');
          }}
        />
      ) : null}

      <section className="panel students-panel" aria-labelledby="students-list-heading">
        <div className="filters">
          <div className="field search-field">
            <label htmlFor="student-search">{t('common.search')}</label>
            <input
              id="student-search"
              type="search"
              value={search}
              placeholder={t('students.searchPlaceholder')}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="status-filter">{t('students.filterStatus')}</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as 'all' | MembershipStatus);
                setPage(0);
              }}
            >
              <option value="all">{t('common.all')}</option>
              {STUDENT_STATUSES.map((status) => (
                <option key={status} value={status}>{t(`status.${status}` as TranslationKey)}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="department-filter">{t('students.filterDepartment')}</label>
            <select
              id="department-filter"
              value={departmentFilter}
              onChange={(event) => {
                setDepartmentFilter(event.target.value);
                setPage(0);
              }}
            >
              <option value="all">{t('common.all')}</option>
              {departments.map((department) => (
                <option key={department} value={department}>{department}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="selection-bar">
          <span>{t('students.selectedCount', { count: selected.size })}</span>
          <button type="button" className="button ghost small" onClick={toggleVisible} disabled={visible.length === 0}>
            {t('students.selectAllVisible')}
          </button>
          <button type="button" className="button ghost small" onClick={() => setSelectedStudentIds([])} disabled={selected.size === 0}>
            {t('students.clearSelection')}
          </button>
        </div>
        <p className="muted small-text">{t('students.notesHidden')}</p>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">{t('common.actions')}</span></th>
                <th scope="col">{t('field.studentId')}</th>
                <th scope="col">{t('field.nameAr')}</th>
                <th scope="col">{t('field.nameEn')}</th>
                <th scope="col">{t('field.department')}</th>
                <th scope="col">{t('field.status')}</th>
                <th scope="col">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((student) => (
                <tr key={student.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.has(student.id)}
                      aria-label={`${t('students.selectedCount', { count: 1 })} — ${student.studentId}`}
                      onChange={() => toggleSelected(student.id)}
                    />
                  </td>
                  <td dir="ltr">{student.studentId}</td>
                  <td dir="auto">{student.nameAr || '—'}</td>
                  <td dir="auto">{student.nameEn || '—'}</td>
                  <td dir="auto">{student.department || '—'}</td>
                  <td><span className={`badge status-${student.status}`}>{t(`status.${student.status}` as TranslationKey)}</span></td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="button ghost small"
                        onClick={() => {
                          setEditing(student);
                          setFormOpen(true);
                        }}
                      >
                        {t('common.edit')}
                      </button>
                      <button type="button" className="button danger small" onClick={() => setDeleteTarget(student)}>
                        {t('common.delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {students.length === 0 ? (
          <div className="empty-state">
            <p>{t('students.emptyAll')}</p>
            <button type="button" className="button ghost" onClick={loadSamples}>{t('students.loadSample')}</button>
          </div>
        ) : null}
        {students.length > 0 && filtered.length === 0 ? <div className="empty-state"><p>{t('students.empty')}</p></div> : null}

        <div className="table-footer">
          <span>{t('students.showing', { shown: filtered.length, total: students.length })}</span>
          <div className="pagination">
            <button type="button" className="button ghost small" disabled={currentPage === 0} onClick={() => setPage((value) => value - 1)}>
              {t('students.previous')}
            </button>
            <span>{t('students.page', { page: currentPage + 1, pages: pageCount })}</span>
            <button type="button" className="button ghost small" disabled={currentPage >= pageCount - 1} onClick={() => setPage((value) => value + 1)}>
              {t('students.next')}
            </button>
          </div>
        </div>
      </section>

      {formOpen ? (
        <div className="modal-backdrop" onMouseDown={() => setFormOpen(false)}>
          <div className="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="student-form-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h2 id="student-form-title">{editing ? t('students.edit') : t('students.add')}</h2>
              <button type="button" className="icon-button" onClick={() => setFormOpen(false)} aria-label={t('common.close')}>×</button>
            </div>
            <StudentForm initial={editing} onSave={saveStudent} onCancel={() => setFormOpen(false)} />
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('common.delete')}
        message={deleteTarget ? t('students.deleteConfirm', { name: deleteTarget.nameEn || deleteTarget.nameAr, id: deleteTarget.studentId }) : ''}
        confirmLabel={t('common.delete')}
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteStudent(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
