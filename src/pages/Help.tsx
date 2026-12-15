import { useI18n } from '../context/AppContext';
import { PageHeader } from '../components/ui';

export function Help(): JSX.Element {
  const { t } = useI18n();
  return (
    <div className="page help-page">
      <PageHeader title={t('help.title')} />
      <div className="help-grid">
        <section className="panel">
          <h2>{t('help.quickStart')}</h2>
          <p>{t('help.quickStartBody')}</p>
          <div className="button-row wrap">
            <a className="button ghost" href="/manuals/USER_MANUAL_EN.md" target="_blank" rel="noopener noreferrer">
              {t('help.manualEn')}
            </a>
            <a className="button ghost" href="/manuals/USER_MANUAL_AR.md" target="_blank" rel="noopener noreferrer">
              {t('help.manualAr')}
            </a>
          </div>
        </section>
        <section className="panel">
          <h2>{t('help.import')}</h2>
          <p>{t('help.importBody')}</p>
        </section>
        <section className="panel">
          <h2>{t('help.printing')}</h2>
          <p>{t('help.printingBody')}</p>
        </section>
        <section className="panel">
          <h2>{t('help.privacy')}</h2>
          <p>{t('help.privacyBody')}</p>
        </section>
        <section className="panel full-width-panel">
          <h2>{t('help.faq')}</h2>
          <dl className="faq-list">
            <dt>{t('help.faq1')}</dt>
            <dd>{t('help.faq1a')}</dd>
            <dt>{t('help.faq2')}</dt>
            <dd>{t('help.faq2a')}</dd>
            <dt>{t('help.faq3')}</dt>
            <dd>{t('help.faq3a')}</dd>
          </dl>
        </section>
      </div>
    </div>
  );
}
