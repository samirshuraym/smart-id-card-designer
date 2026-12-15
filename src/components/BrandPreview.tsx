import type { CSSProperties } from 'react';
import { useI18n } from '../context/AppContext';
import type { OrganizationSettings } from '../types';

export function BrandPreview({ org }: { org: OrganizationSettings }): JSX.Element {
  const { t } = useI18n();
  const style = {
    '--brand-primary': org.primaryColor,
    '--brand-secondary': org.secondaryColor,
  } as CSSProperties;
  const hasName = Boolean(org.nameAr.trim() || org.nameEn.trim());

  return (
    <div className="brand-preview" style={style}>
      <div className="brand-preview-top">
        <div className="brand-preview-logo">
          {org.logo ? <img src={org.logo.dataUrl} alt={t('field.logo')} /> : <span aria-hidden="true">◇</span>}
        </div>
        <div className="brand-preview-name">
          {org.nameAr ? (
            <strong dir="rtl" lang="ar">
              {org.nameAr}
            </strong>
          ) : null}
          {org.nameEn ? <span dir="ltr" lang="en">{org.nameEn}</span> : null}
          {!hasName ? <span className="muted">{t('home.notConfigured')}</span> : null}
        </div>
      </div>
      <div className="brand-preview-swatches" aria-label={t('settings.brandPreview')}>
        <span className="swatch" style={{ background: org.primaryColor }} />
        <span className="swatch" style={{ background: org.secondaryColor }} />
        <code>{org.primaryColor}</code>
        <code>{org.secondaryColor}</code>
      </div>
      <dl className="brand-preview-details">
        {org.directorName ? <div><dt>{t('field.directorName')}</dt><dd>{org.directorName}</dd></div> : null}
        {org.phone ? <div><dt>{t('field.phone')}</dt><dd dir="ltr">{org.phone}</dd></div> : null}
        {org.email ? <div><dt>{t('field.email')}</dt><dd dir="ltr">{org.email}</dd></div> : null}
        {org.website ? <div><dt>{t('field.website')}</dt><dd dir="ltr">{org.website}</dd></div> : null}
      </dl>
      <div className="brand-preview-images">
        {org.signature ? <img src={org.signature.dataUrl} alt={t('settings.signaturePreview')} /> : null}
        {org.stamp ? <img src={org.stamp.dataUrl} alt={t('settings.stampPreview')} /> : null}
      </div>
    </div>
  );
}
