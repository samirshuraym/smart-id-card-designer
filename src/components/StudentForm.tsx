import { useMemo, useState } from 'react';
import { createEmptyStudent, STUDENT_STATUSES } from '../constants';
import { useApp, useI18n } from '../context/AppContext';
import type { TranslationKey } from '../i18n/translations';
import { createId } from '../lib/utils';
import { validateStudent, type StudentIssue } from '../lib/validation';
import type { MembershipStatus, Student } from '../types';

export function StudentForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Student | null;
  onSave: (student: Student) => void;
  onCancel: () => void;
}): JSX.Element {
  const { students } = useApp();
  const { t } = useI18n();
  const [form, setForm] = useState<Student>(() =>
    initial ? { ...initial } : { ...createEmptyStudent(), id: createId() },
  );
  const [submitted, setSubmitted] = useState(false);
  const issues = useMemo(
    () => validateStudent(form, students, initial ? form.id : undefined),
    [form, students, initial],
  );

  const errorFor = (field: keyof Student): string | null => {
    if (!submitted) return null;
    const issue = issues.find((item) => item.field === field);
    return issue ? issueMessage(issue) : null;
  };

  const issueMessage = (issue: StudentIssue): string => {
    switch (issue.code) {
      case 'duplicateId':
        return t('students.duplicateId', {
          name: issue.params?.name ?? '',
        });
      case 'missingStudentId':
        return t('students.requiredId');
      case 'missingName':
        return t('students.requiredName');
      case 'invalidEnrollmentDate':
      case 'invalidExpiryDate':
        return t('students.invalidDate');
      case 'invalidStatus':
        return t('import.issue.invalidStatus', { value: form.status });
      default:
        return t('error.generic');
    }
  };

  const update = <K extends keyof Student>(key: K, value: Student[K]): void => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const textInput = (
    key: 'nameAr' | 'nameEn' | 'studentId' | 'department' | 'course' | 'supervisor',
    dir: 'rtl' | 'ltr' | 'auto' = 'auto',
  ): JSX.Element => {
    const error = errorFor(key);
    return (
      <div className="field">
        <label htmlFor={`student-${key}`}>{t(`field.${key}` as TranslationKey)}</label>
        <input
          id={`student-${key}`}
          dir={dir}
          value={form[key]}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `student-${key}-error` : undefined}
          onChange={(event) => update(key, event.target.value)}
        />
        {error ? (
          <p id={`student-${key}-error`} className="field-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <form
      className="student-form"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
        if (issues.length === 0) onSave(form);
      }}
      noValidate
    >
      <div className="form-grid two">
        {textInput('nameAr', 'rtl')}
        {textInput('nameEn', 'ltr')}
        {textInput('studentId', 'ltr')}
        {textInput('department')}
        {textInput('course')}
        {textInput('supervisor')}
        <div className="field">
          <label htmlFor="student-enrollmentDate">{t('field.enrollmentDate')}</label>
          <input
            id="student-enrollmentDate"
            type="date"
            value={form.enrollmentDate}
            aria-invalid={Boolean(errorFor('enrollmentDate'))}
            onChange={(event) => update('enrollmentDate', event.target.value)}
          />
          {errorFor('enrollmentDate') ? (
            <p className="field-error" role="alert">{errorFor('enrollmentDate')}</p>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="student-expiryDate">{t('field.expiryDate')}</label>
          <input
            id="student-expiryDate"
            type="date"
            value={form.expiryDate}
            aria-invalid={Boolean(errorFor('expiryDate'))}
            onChange={(event) => update('expiryDate', event.target.value)}
          />
          {errorFor('expiryDate') ? (
            <p className="field-error" role="alert">{errorFor('expiryDate')}</p>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="student-status">{t('field.status')}</label>
          <select
            id="student-status"
            value={form.status}
            onChange={(event) => update('status', event.target.value as MembershipStatus)}
          >
            {STUDENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`status.${status}` as TranslationKey)}
              </option>
            ))}
          </select>
        </div>
        <div className="field full-width">
          <label htmlFor="student-notes">{t('field.notes')}</label>
          <textarea
            id="student-notes"
            rows={3}
            dir="auto"
            value={form.notes}
            onChange={(event) => update('notes', event.target.value)}
          />
        </div>
      </div>
      {submitted && issues.length > 0 ? (
        <ul className="error-list" role="alert">
          {issues.map((issue, index) => (
            <li key={`${issue.field}-${index}`}>{issueMessage(issue)}</li>
          ))}
        </ul>
      ) : null}
      <div className="modal-actions">
        <button type="button" className="button ghost" onClick={onCancel}>
          {t('common.cancel')}
        </button>
        <button type="submit" className="button primary">
          {t('common.save')}
        </button>
      </div>
    </form>
  );
}
