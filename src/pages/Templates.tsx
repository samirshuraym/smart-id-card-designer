import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CardPreview } from '../components/CardPreview';
import { TemplateEditorModal } from '../components/TemplateEditorModal';
import { ConfirmDialog, PageHeader } from '../components/ui';
import { PREVIEW_TEST_STUDENTS } from '../data/sampleStudents';
import { useApp, useI18n } from '../context/AppContext';
import { deepClone } from '../lib/utils';
import type { CardTemplate } from '../types';

export function Templates(): JSX.Element {
  const {
    templates,
    settings,
    duplicateTemplate,
    deleteTemplate,
    updateTemplate,
    updateDesigner,
    notify,
  } = useApp();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [editing, setEditing] = useState<CardTemplate | null>(null);
  const [deleting, setDeleting] = useState<CardTemplate | null>(null);

  const useTemplate = (template: CardTemplate): void => {
    updateDesigner((current) => ({
      ...current,
      templateId: template.id,
      orientation: template.orientation,
      widthMm: template.widthMm,
      heightMm: template.heightMm,
    }));
    navigate('/designer');
  };

  const duplicate = (template: CardTemplate): void => {
    const id = duplicateTemplate(template.id);
    if (!id) return;
    const created = deepClone(template);
    created.id = id;
    created.isCustom = true;
    created.basedOn = template.id;
    created.name = `${template.name} ${t('templates.duplicateName')}`;
    created.nameAr = `${template.nameAr} نسخة`;
    setEditing(created);
    notify(t('templates.localOnly'), 'info');
  };

  return (
    <div className="page">
      <PageHeader title={t('templates.title')} subtitle={t('templates.subtitle')} />
      <p className="notice">{t('templates.localOnly')}</p>
      <div className="template-grid">
        {templates.map((template) => (
          <article className="panel template-card" key={template.id}>
            <div className="template-preview">
              <CardPreview
                student={PREVIEW_TEST_STUDENTS.long}
                template={template}
                options={{ widthMm: template.widthMm, heightMm: template.heightMm, pxPerMm: 2.6 }}
              />
            </div>
            <div className="template-card-body">
              <div className="template-title-row">
                <h2 dir="auto">{lang === 'ar' ? template.nameAr : template.name}</h2>
                <span className="badge">{template.isCustom ? t('templates.custom') : t('templates.builtIn')}</span>
              </div>
              <p className="muted">{lang === 'ar' ? template.descriptionAr : template.description}</p>
              <div className="button-row wrap">
                <button type="button" className="button primary small" onClick={() => useTemplate(template)}>
                  {t('templates.use')}
                </button>
                <button type="button" className="button ghost small" onClick={() => duplicate(template)}>
                  {t('templates.duplicate')}
                </button>
                {template.isCustom ? (
                  <>
                    <button
                      type="button"
                      className="button ghost small"
                      onClick={() => setEditing(template)}
                    >
                      {t('designer.adjust')}
                    </button>
                    <button type="button" className="button danger small" onClick={() => setDeleting(template)}>
                      {t('templates.delete')}
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
      {settings.remember ? null : <p className="notice warning">{t('templates.localOnly')}</p>}

      {editing ? (
        <TemplateEditorModal
          template={editing}
          onChange={setEditing}
          onClose={() => {
            updateTemplate(editing);
            if (!settings.remember) notify(t('templates.localOnly'), 'info');
            setEditing(null);
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title={t('templates.delete')}
        message={deleting ? t('templates.deleteConfirm', { name: deleting.name }) : ''}
        confirmLabel={t('common.delete')}
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteTemplate(deleting.id);
            notify(t('common.saved'), 'success');
          }
          setDeleting(null);
        }}
      />
    </div>
  );
}
