import { useMemo, useState } from 'react';
import { CardPreview } from '../components/CardPreview';
import { TemplateEditorModal } from '../components/TemplateEditorModal';
import { PageHeader } from '../components/ui';
import { DEFAULT_DPI } from '../constants';
import { useApp, useI18n } from '../context/AppContext';
import { PREVIEW_TEST_STUDENTS } from '../data/sampleStudents';
import type { TranslationKey } from '../i18n/translations';
import { renderCard } from '../lib/cardRenderer';
import { triggerDownload } from '../lib/download';
import {
  canvasToPngBlob,
  createPdfDocument,
  createPngZip,
  getPdfPageSize,
} from '../lib/export';
import { deepClone, slugifyFileName } from '../lib/utils';
import { builtInTemplates } from '../templates/builtInTemplates';
import type { CardTemplate, Orientation, Student } from '../types';

type TestMode = 'long' | 'mixed' | 'diacritics' | null;

export function Designer(): JSX.Element {
  const {
    org,
    students,
    templates,
    settings,
    updateDesigner,
    duplicateTemplate,
    updateTemplate,
    notify,
  } = useApp();
  const { t } = useI18n();
  const design = settings.designer;
  const template = templates.find((item) => item.id === design.templateId) ?? builtInTemplates[0];
  const [testMode, setTestMode] = useState<TestMode>(null);
  const [editingTemplate, setEditingTemplate] = useState<CardTemplate | null>(null);
  const [busy, setBusy] = useState(false);

  const activeStudentId = design.selectedStudentId ?? students[0]?.id ?? null;
  const student: Student = testMode
    ? PREVIEW_TEST_STUDENTS[testMode]
    : students.find((item) => item.id === activeStudentId) ?? PREVIEW_TEST_STUDENTS.long;

  const selectedStudents = useMemo(
    () => students.filter((item) => design.selectedStudentIds.includes(item.id)),
    [students, design.selectedStudentIds],
  );

  const dimensionsValid =
    design.widthMm >= 30 && design.widthMm <= 200 && design.heightMm >= 30 && design.heightMm <= 200;
  const pageSize = getPdfPageSize({
    widthMm: design.widthMm,
    heightMm: design.heightMm,
    bleedMm: design.bleedMm,
    cropMarks: design.cropMarks,
  });

  const patchDesign = (patch: Partial<typeof design>): void => {
    updateDesigner((current) => ({ ...current, ...patch }));
  };

  const setOrientation = (orientation: Orientation): void => {
    if (orientation === design.orientation) return;
    patchDesign({
      orientation,
      widthMm: design.heightMm,
      heightMm: design.widthMm,
    });
  };

  const renderForExport = async (target: Student): Promise<HTMLCanvasElement> => {
    const canvas = document.createElement('canvas');
    await renderCard(canvas, {
      org,
      student: target,
      template,
      options: {
        widthMm: design.widthMm,
        heightMm: design.heightMm,
        showQr: design.showQr,
        pxPerMm: DEFAULT_DPI / 25.4,
      },
    });
    return canvas;
  };

  const printConfig = {
    widthMm: design.widthMm,
    heightMm: design.heightMm,
    bleedMm: design.bleedMm,
    cropMarks: design.cropMarks,
  };

  const guard = (targets: Student[]): boolean => {
    if (!dimensionsValid) {
      notify(t('error.invalidDimensions'), 'error');
      return false;
    }
    if (!template) {
      notify(t('error.noTemplate'), 'error');
      return false;
    }
    if (targets.length === 0) {
      notify(t('error.noStudents'), 'error');
      return false;
    }
    return true;
  };

  const exportPng = async (target: Student): Promise<void> => {
    if (!guard([target])) return;
    setBusy(true);
    try {
      const canvas = await renderForExport(target);
      const blob = await canvasToPngBlob(canvas);
      const fileName = `${slugifyFileName(`${target.studentId || 'student'}_${target.nameEn || target.nameAr || 'card'}`)}.png`;
      triggerDownload(blob, fileName);
      notify(t('designer.exported', { file: fileName }), 'success');
    } catch (cause) {
      notify(t('designer.exportFailed', { message: cause instanceof Error ? cause.message : '' }), 'error');
    } finally {
      setBusy(false);
    }
  };

  const exportPdf = async (targets: Student[]): Promise<void> => {
    if (!guard(targets)) return;
    setBusy(true);
    try {
      const pdf = await createPdfDocument(targets, renderForExport, printConfig);
      const fileName = targets.length === 1
        ? `${slugifyFileName(`${targets[0].studentId || 'student'}_${targets[0].nameEn || targets[0].nameAr || 'card'}`)}.pdf`
        : 'student-cards-batch.pdf';
      pdf.save(fileName);
      notify(t('designer.exported', { file: fileName }), 'success');
    } catch (cause) {
      notify(t('designer.exportFailed', { message: cause instanceof Error ? cause.message : '' }), 'error');
    } finally {
      setBusy(false);
    }
  };

  const exportZip = async (): Promise<void> => {
    if (!guard(selectedStudents)) return;
    setBusy(true);
    try {
      const blob = await createPngZip(selectedStudents, renderForExport);
      const fileName = `student-cards-${selectedStudents.length}.zip`;
      triggerDownload(blob, fileName);
      notify(t('designer.exported', { file: fileName }), 'success');
    } catch (cause) {
      notify(t('designer.exportFailed', { message: cause instanceof Error ? cause.message : '' }), 'error');
    } finally {
      setBusy(false);
    }
  };

  const startAdjusting = (): void => {
    if (template.isCustom) {
      setEditingTemplate(deepClone(template));
      return;
    }
    const id = duplicateTemplate(template.id);
    if (!id) return;
    const copy = deepClone(template);
    copy.id = id;
    copy.isCustom = true;
    copy.basedOn = template.id;
    copy.name = `${template.name} ${t('templates.duplicateName')}`;
    copy.nameAr = `${template.nameAr} نسخة`;
    patchDesign({ templateId: id });
    setEditingTemplate(copy);
    notify(t('designer.adjustHint'), 'info');
  };

  const testButtons: Array<{ key: Exclude<TestMode, null>; label: TranslationKey }> = [
    { key: 'long', label: 'designer.testLong' },
    { key: 'mixed', label: 'designer.testMixed' },
    { key: 'diacritics', label: 'designer.testDiacritics' },
  ];

  return (
    <div className="page">
      <PageHeader title={t('designer.title')} subtitle={t('designer.subtitle')} />
      <div className="designer-grid">
        <aside className="panel designer-controls">
          <h2>{t('designer.cardSettings')}</h2>
          <div className="field">
            <label htmlFor="template-select">{t('designer.template')}</label>
            <select
              id="template-select"
              value={template.id}
              onChange={(event) => {
                const next = templates.find((item) => item.id === event.target.value);
                if (!next) return;
                patchDesign({
                  templateId: next.id,
                  orientation: next.orientation,
                  widthMm: next.widthMm,
                  heightMm: next.heightMm,
                });
              }}
            >
              {templates.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.isCustom ? `${item.name} (${t('templates.custom')})` : item.name}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="field-group">
            <legend>{t('designer.orientation')}</legend>
            <div className="segmented">
              <button
                type="button"
                className={design.orientation === 'landscape' ? 'active' : ''}
                onClick={() => setOrientation('landscape')}
              >
                {t('designer.landscape')}
              </button>
              <button
                type="button"
                className={design.orientation === 'portrait' ? 'active' : ''}
                onClick={() => setOrientation('portrait')}
              >
                {t('designer.portrait')}
              </button>
            </div>
          </fieldset>

          <div className="form-grid two compact-grid">
            <div className="field compact">
              <label htmlFor="card-width">{t('designer.widthMm')}</label>
              <input
                id="card-width"
                type="number"
                min={30}
                max={200}
                step={0.1}
                value={design.widthMm}
                onChange={(event) => patchDesign({ widthMm: Number(event.target.value) })}
              />
            </div>
            <div className="field compact">
              <label htmlFor="card-height">{t('designer.heightMm')}</label>
              <input
                id="card-height"
                type="number"
                min={30}
                max={200}
                step={0.1}
                value={design.heightMm}
                onChange={(event) => patchDesign({ heightMm: Number(event.target.value) })}
              />
            </div>
          </div>
          {!dimensionsValid ? <p className="field-error" role="alert">{t('error.invalidDimensions')}</p> : null}
          <p className="muted small-text">
            PDF: {pageSize.width.toFixed(1)} × {pageSize.height.toFixed(1)} mm
          </p>

          <div className="field">
            <label htmlFor="preview-student">{t('designer.student')}</label>
            <select
              id="preview-student"
              value={activeStudentId ?? ''}
              onChange={(event) => {
                setTestMode(null);
                patchDesign({ selectedStudentId: event.target.value });
              }}
            >
              {students.length === 0 ? <option value="">{t('designer.noStudent')}</option> : null}
              {students.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.studentId} — {item.nameEn || item.nameAr}
                </option>
              ))}
            </select>
          </div>

          <div className="check-stack">
            <label>
              <input type="checkbox" checked={design.showQr} onChange={(event) => patchDesign({ showQr: event.target.checked })} />
              {t('designer.showQr')}
            </label>
            <small className="field-hint">{t('designer.qrHint')}</small>
            <label>
              <input
                type="checkbox"
                checked={design.cropMarks}
                disabled={design.bleedMm === 0}
                onChange={(event) => patchDesign({ cropMarks: event.target.checked })}
              />
              {t('designer.cropMarks')}
            </label>
          </div>

          <div className="field">
            <label htmlFor="bleed-select">{t('designer.bleed')}</label>
            <select
              id="bleed-select"
              value={design.bleedMm}
              onChange={(event) => {
                const bleed = Number(event.target.value);
                patchDesign({ bleedMm: bleed, cropMarks: bleed === 0 ? false : design.cropMarks });
              }}
            >
              <option value={0}>{t('designer.bleedNone')}</option>
              <option value={3}>{t('designer.bleed3')}</option>
            </select>
          </div>

          <button type="button" className="button ghost full" onClick={startAdjusting}>
            {t('designer.adjust')}
          </button>

          <section className="designer-subsection">
            <h3>{t('designer.testTitle')}</h3>
            <div className="button-row wrap">
              {testButtons.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={testMode === item.key ? 'button small active' : 'button ghost small'}
                  onClick={() => setTestMode(item.key)}
                >
                  {t(item.label)}
                </button>
              ))}
              <button type="button" className="button ghost small" onClick={() => setTestMode(null)}>
                {t('designer.testReset')}
              </button>
            </div>
            {testMode ? <p className="muted small-text">{t('designer.testActive', { label: t(testButtons.find((item) => item.key === testMode)?.label ?? 'designer.testLong') })}</p> : null}
          </section>

          <section className="designer-subsection">
            <h3>{t('designer.batchSelection')}</h3>
            <p className="muted small-text">{t('students.selectedCount', { count: selectedStudents.length })}</p>
            <div className="selection-list">
              {students.slice(0, 200).map((item) => (
                <label key={item.id}>
                  <input
                    type="checkbox"
                    checked={design.selectedStudentIds.includes(item.id)}
                    onChange={(event) => {
                      const next = new Set(design.selectedStudentIds);
                      if (event.target.checked) next.add(item.id);
                      else next.delete(item.id);
                      patchDesign({ selectedStudentIds: Array.from(next) });
                    }}
                  />
                  <span>{item.studentId} — {item.nameEn || item.nameAr}</span>
                </label>
              ))}
            </div>
          </section>
        </aside>

        <section className="designer-preview-column">
          <div className="panel preview-panel">
            <div className="preview-heading">
              <h2>{t('common.preview')}</h2>
              <span className="badge">{template.name}</span>
            </div>
            <CardPreview
              student={student}
              template={template}
              options={{
                widthMm: design.widthMm,
                heightMm: design.heightMm,
                showQr: design.showQr,
                pxPerMm: 4,
              }}
            />
          </div>

          <div className="panel export-panel">
            <h2>{t('common.export')}</h2>
            <p className="muted small-text">{t('designer.exportHint')}</p>
            <div className="button-row wrap">
              <button type="button" className="button primary" disabled={busy || students.length === 0} onClick={() => void exportPng(student)}>
                {t('designer.exportSinglePng')}
              </button>
              <button type="button" className="button ghost" disabled={busy || students.length === 0} onClick={() => void exportPdf([student])}>
                {t('designer.exportSinglePdf')}
              </button>
              <button type="button" className="button ghost" disabled={busy || selectedStudents.length === 0} onClick={() => void exportZip()}>
                {t('designer.exportBatchPng')}
              </button>
              <button type="button" className="button ghost" disabled={busy || selectedStudents.length === 0} onClick={() => void exportPdf(selectedStudents)}>
                {t('designer.exportBatchPdf')}
              </button>
            </div>
          </div>
        </section>
      </div>

      {editingTemplate ? (
        <TemplateEditorModal
          template={editingTemplate}
          onChange={setEditingTemplate}
          onClose={() => {
            if (editingTemplate) updateTemplate(editingTemplate);
            setEditingTemplate(null);
          }}
        />
      ) : null}
    </div>
  );
}
