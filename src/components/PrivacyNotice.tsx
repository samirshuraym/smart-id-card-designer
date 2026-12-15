import { useApp, useI18n } from '../context/AppContext';

export function PrivacyNotice(): JSX.Element {
  const { acceptPrivacy } = useApp();
  const { t } = useI18n();
  return (
    <div className="gate-shell">
      <section className="gate-card" aria-labelledby="privacy-title">
        <div className="gate-icon" aria-hidden="true">◎</div>
        <h1 id="privacy-title">{t('privacy.title')}</h1>
        <p>{t('privacy.body1')}</p>
        <p>{t('privacy.body2')}</p>
        <p>{t('privacy.body3')}</p>
        <button type="button" className="button primary full" onClick={acceptPrivacy}>
          {t('privacy.accept')}
        </button>
      </section>
    </div>
  );
}
