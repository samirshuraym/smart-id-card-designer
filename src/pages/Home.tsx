import { Link } from 'react-router-dom';
import { useApp, useI18n } from '../context/AppContext';
import { formatTimestamp } from '../lib/utils';
import { PageHeader } from '../components/ui';

export function Home(): JSX.Element {
  const { students, settings, org, templates } = useApp();
  const { t, lang } = useI18n();
  const organizationName = org.nameAr || org.nameEn || t('home.notConfigured');

  return (
    <div className="page">
      <PageHeader title={t('home.title')} subtitle={t('home.subtitle')} />
      <div className="stat-grid">
        <section className="stat-card">
          <span className="stat-label">{t('home.studentCount')}</span>
          <strong className="stat-value">{students.length}</strong>
          <Link className="text-link" to="/students">{t('home.actionStudents')} →</Link>
        </section>
        <section className="stat-card">
          <span className="stat-label">{t('home.lastImport')}</span>
          <strong className="stat-value small">
            {settings.lastImport ? formatTimestamp(settings.lastImport, lang) : t('home.neverImported')}
          </strong>
          <Link className="text-link" to="/students">{t('home.actionImport')} →</Link>
        </section>
        <section className="stat-card">
          <span className="stat-label">{t('home.organization')}</span>
          <strong className="stat-value small" dir="auto">{organizationName}</strong>
          <Link className="text-link" to="/settings">{t('nav.settings')} →</Link>
        </section>
        <section className="stat-card">
          <span className="stat-label">{t('nav.templates')}</span>
          <strong className="stat-value">{templates.length}</strong>
          <Link className="text-link" to="/designer">{t('home.actionDesign')} →</Link>
        </section>
      </div>
      <section className="panel quick-actions">
        <h2>{t('home.quickActions')}</h2>
        <div className="action-row">
          <Link className="button primary" to="/students">{t('home.actionStudents')}</Link>
          <Link className="button ghost" to="/designer">{t('home.actionDesign')}</Link>
          <Link className="button ghost" to="/templates">{t('nav.templates')}</Link>
        </div>
      </section>
    </div>
  );
}
