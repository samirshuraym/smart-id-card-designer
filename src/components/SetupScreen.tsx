import { useApp, useI18n } from '../context/AppContext';
import { BrandPreview } from './BrandPreview';
import { OrganizationForm } from './OrganizationForm';

export function SetupScreen(): JSX.Element {
  const { org, setOrg, completeSetup } = useApp();
  const { t } = useI18n();
  return (
    <div className="setup-shell">
      <header className="setup-header">
        <h1>{t('setup.title')}</h1>
        <p>{t('setup.subtitle')}</p>
      </header>
      <div className="setup-grid">
        <section className="panel">
          <OrganizationForm org={org} onChange={(next) => setOrg(() => next)} />
          <div className="setup-actions">
            <button type="button" className="button ghost" onClick={completeSetup}>
              {t('setup.skip')}
            </button>
            <button type="button" className="button primary" onClick={completeSetup}>
              {t('setup.finish')}
            </button>
          </div>
        </section>
        <aside className="panel">
          <h2>{t('settings.brandPreview')}</h2>
          <BrandPreview org={org} />
        </aside>
      </div>
    </div>
  );
}
