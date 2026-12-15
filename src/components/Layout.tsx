import { NavLink, Outlet } from 'react-router-dom';
import { useApp, useI18n } from '../context/AppContext';
import type { TranslationKey } from '../i18n/translations';

const NAV_ITEMS: Array<{ to: string; label: TranslationKey }> = [
  { to: '/', label: 'nav.home' },
  { to: '/students', label: 'nav.students' },
  { to: '/designer', label: 'nav.designer' },
  { to: '/templates', label: 'nav.templates' },
  { to: '/settings', label: 'nav.settings' },
  { to: '/help', label: 'nav.help' },
];

export function Layout(): JSX.Element {
  const { org, setOrg, notice, dismissNotice, settings } = useApp();
  const { t } = useI18n();

  const toggleLanguage = (): void => {
    setOrg((current) => ({
      ...current,
      interfaceLang: current.interfaceLang === 'en' ? 'ar' : 'en',
    }));
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {t('common.continue')}
      </a>
      <header className="app-header">
        <div className="header-inner">
          <NavLink to="/" className="brand" aria-label={t('app.name')}>
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
            </span>
            <span className="brand-copy">
              <strong>{t('app.name')}</strong>
              <small>{t('app.tagline')}</small>
            </span>
          </NavLink>
          <div className="header-actions">
            {settings.remember ? <span className="badge badge-local">{t('home.privacyBadge')}</span> : null}
            <button
              type="button"
              className="button ghost small"
              onClick={toggleLanguage}
              aria-label={t('field.interfaceLang')}
            >
              {org.interfaceLang === 'en' ? 'العربية' : 'English'}
            </button>
          </div>
        </div>
        <nav className="main-nav" aria-label={t('app.name')}>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {t(item.label)}
            </NavLink>
          ))}
        </nav>
      </header>

      <main id="main-content" className="main-content">
        <Outlet />
      </main>

      <footer className="app-footer">
        <span>{t('app.name')}</span>
        <span aria-hidden="true">•</span>
        <span>{t('home.privacyBadge')}</span>
      </footer>

      {notice ? (
        <div
          className={`toast toast-${notice.type}`}
          role={notice.type === 'error' ? 'alert' : 'status'}
          aria-live={notice.type === 'error' ? 'assertive' : 'polite'}
        >
          <span>{notice.message}</span>
          <button type="button" className="icon-button" onClick={dismissNotice} aria-label={t('common.close')}>
            ×
          </button>
        </div>
      ) : null}
    </div>
  );
}
