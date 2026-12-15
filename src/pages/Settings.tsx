import { useState } from 'react';
import { BrandPreview } from '../components/BrandPreview';
import { CardPreview } from '../components/CardPreview';
import { OrganizationForm } from '../components/OrganizationForm';
import { ConfirmDialog, PageHeader, Toggle } from '../components/ui';
import { PREVIEW_TEST_STUDENTS } from '../data/sampleStudents';
import { useApp, useI18n } from '../context/AppContext';

export function Settings(): JSX.Element {
  const { org, setOrg, students, templates, settings, updateSettings, clearAll, notify } = useApp();
  const { t } = useI18n();
  const [confirmClear, setConfirmClear] = useState(false);
  const template = templates.find((item) => item.id === settings.designer.templateId) ?? templates[0];
  const previewStudent = students[0] ?? PREVIEW_TEST_STUDENTS.long;

  return (
    <div className="page">
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="settings-grid">
        <div className="main-column">
          <section className="panel">
            <OrganizationForm org={org} onChange={(next) => setOrg(() => next)} />
          </section>
          <section className="panel" aria-labelledby="local-data-heading">
            <h2 id="local-data-heading">{t('settings.localData')}</h2>
            <Toggle
              checked={settings.remember}
              label={t('settings.remember')}
              hint={t('settings.rememberHint')}
              onChange={(checked) => {
                updateSettings((current) => ({ ...current, remember: checked }));
                notify(t('common.saved'), 'success');
              }}
            />
            {settings.remember ? (
              <p className="notice warning" role="status">{t('settings.rememberWarning')}</p>
            ) : null}
            <button type="button" className="button danger" onClick={() => setConfirmClear(true)}>
              {t('settings.clearAll')}
            </button>
          </section>
        </div>
        <aside className="side-column">
          <section className="panel sticky-panel">
            <h2>{t('settings.brandPreview')}</h2>
            <BrandPreview org={org} />
            <h3>{t('common.preview')}</h3>
            <CardPreview
              student={previewStudent}
              template={template}
              options={{
                widthMm: settings.designer.widthMm,
                heightMm: settings.designer.heightMm,
                showQr: settings.designer.showQr,
              }}
            />
          </section>
        </aside>
      </div>
      <ConfirmDialog
        open={confirmClear}
        title={t('settings.clearAll')}
        message={t('settings.clearConfirm')}
        confirmLabel={t('settings.clearAll')}
        destructive
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearAll();
          setConfirmClear(false);
          notify(t('settings.cleared'), 'success');
        }}
      />
    </div>
  );
}
