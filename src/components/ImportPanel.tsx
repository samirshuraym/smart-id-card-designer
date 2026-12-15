import { useRef, useState } from 'react';
import { useApp, useI18n } from '../context/AppContext';
import type { TranslationKey } from '../i18n/translations';
import { downloadSampleCsv, parseStudentFile } from '../lib/import';
import type { ImportIssue, ImportResult, Student } from '../types';
import { PageHeader, Spinner } from './ui';

export function ImportPanel({ onImported }: { onImported: (rows: Student[], fileName: string) => void }): JSX.Element {
  const { students } = useApp();
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const issueMessage = (issue: ImportIssue): string => {
    const key = `import.issue.${issue.code}` as TranslationKey;
    return t(key, {
      value: issue.value ?? '',
      row: issue.value ?? '',
    });
  };

  const handleFile = async (file: File | undefined): Promise<void> => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const parsed = await parseStudentFile(file, students);
      setResult(parsed);
      setSelected(new Set(parsed.rows.filter((row) => row.issues.length === 0).map((row) => row.rowNumber)));
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '';
      if (message === 'File too large') setError(t('import.fileTooLarge'));
      else if (message === 'Unsupported file type') setError(t('import.unsupported'));
      else setError(t('import.parseFailed'));
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const toggle = (rowNumber: number): void => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(rowNumber)) next.delete(rowNumber);
      else next.add(rowNumber);
      return next;
    });
  };

  const importSelected = (): void => {
    if (!result) return;
    const rows = result.rows
      .filter((row) => selected.has(row.rowNumber) && row.issues.length === 0)
      .map((row) => row.student);
    if (rows.length === 0) {
      setError(t('import.noValidRows'));
      return;
    }
    onImported(rows, result.fileName);
    setResult(null);
    setSelected(new Set());
    setError(null);
  };

  const validCount = result?.rows.filter((row) => row.issues.length === 0).length ?? 0;
  const selectedValidCount = result
    ? result.rows.filter((row) => selected.has(row.rowNumber) && row.issues.length === 0).length
    : 0;

  return (
    <section className="panel import-panel" aria-labelledby="import-title">
      <PageHeader title={t('import.title')} subtitle={t('import.subtitle')} />
      <div className="import-toolbar">
        <div className="field">
          <label htmlFor="import-file">{t('import.choose')}</label>
          <input
            ref={inputRef}
            id="import-file"
            type="file"
            accept=".csv,.txt,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
        </div>
        <button type="button" className="button ghost" onClick={downloadSampleCsv}>
          {t('import.downloadTemplate')}
        </button>
      </div>
      {loading ? <Spinner /> : null}
      {error ? <p className="field-error" role="alert">{error}</p> : null}

      {result ? (
        <div className="import-result">
          <h3>{t('import.previewTitle')} — {result.fileName}</h3>
          <p className="muted">
            {t('import.detected', { headers: result.detectedHeaders.join(', ') || t('common.none') })}
          </p>
          {result.missingHeaders.length > 0 ? (
            <p className="field-error">
              {t('import.missingHeaders', { headers: result.missingHeaders.join(', ') })}
            </p>
          ) : null}
          <details className="import-format">
            <summary>{t('import.formatTitle')}</summary>
            <p>{t('import.formatBody')}</p>
          </details>
          <div className="table-scroll">
            <table className="data-table import-table">
              <thead>
                <tr>
                  <th scope="col"><span className="sr-only">{t('common.actions')}</span></th>
                  <th scope="col">{t('import.row')}</th>
                  <th scope="col">{t('field.nameAr')}</th>
                  <th scope="col">{t('field.nameEn')}</th>
                  <th scope="col">{t('field.studentId')}</th>
                  <th scope="col">{t('import.issues')}</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => {
                  const invalid = row.issues.length > 0;
                  return (
                    <tr key={row.rowNumber} className={invalid ? 'row-invalid' : ''}>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`${t('import.importable')} ${t('import.row')} ${row.rowNumber}`}
                          checked={!invalid && selected.has(row.rowNumber)}
                          disabled={invalid}
                          onChange={() => toggle(row.rowNumber)}
                        />
                      </td>
                      <td>{row.rowNumber}</td>
                      <td dir="auto">{row.student.nameAr || '—'}</td>
                      <td dir="auto">{row.student.nameEn || '—'}</td>
                      <td dir="ltr">{row.student.studentId || '—'}</td>
                      <td>
                        {invalid ? (
                          <ul className="issue-list">
                            {row.issues.map((issue, index) => (
                              <li key={`${issue.code}-${index}`}>{issueMessage(issue)}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="badge badge-ok">{t('import.importable')}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="import-footer">
            <p className="muted">
              {t('students.selectedCount', { count: selectedValidCount })} · {validCount} {t('import.importable')}
            </p>
            <button
              type="button"
              className="button primary"
              onClick={importSelected}
              disabled={selectedValidCount === 0}
            >
              {t('import.importSelected', { count: selectedValidCount })}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
