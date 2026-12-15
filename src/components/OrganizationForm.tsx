import { useI18n } from '../context/AppContext';
import { CARD_LANGUAGE_MODES } from '../constants';
import type { TranslationKey } from '../i18n/translations';
import type { CardLanguageMode, InterfaceLanguage, OrganizationSettings } from '../types';
import { ImageField } from './ImageField';

export function OrganizationForm({
  org,
  onChange,
}: {
  org: OrganizationSettings;
  onChange: (next: OrganizationSettings) => void;
}): JSX.Element {
  const { t } = useI18n();
  const update = <K extends keyof OrganizationSettings>(key: K, value: OrganizationSettings[K]): void => {
    onChange({ ...org, [key]: value });
  };

  const textField = (
    key:
      | 'nameAr'
      | 'nameEn'
      | 'directorName'
      | 'supervisorName'
      | 'address'
      | 'phone'
      | 'email'
      | 'website',
    type: 'text' | 'email' | 'tel' | 'url' = 'text',
    direction?: 'rtl' | 'ltr',
  ): JSX.Element => (
    <div className="field">
      <label htmlFor={key}>{t(`field.${key}` as TranslationKey)}</label>
      <input
        id={key}
        type={type}
        dir={direction}
        value={org[key]}
        onChange={(event) => update(key, event.target.value)}
        autoComplete="off"
      />
    </div>
  );

  return (
    <div className="form-grid">
      <section className="form-section" aria-labelledby="branding-heading">
        <h3 id="branding-heading">{t('settings.branding')}</h3>
        <div className="form-grid two">
          {textField('nameAr', 'text', 'rtl')}
          {textField('nameEn', 'text', 'ltr')}
          {textField('directorName')}
          {textField('supervisorName')}
        </div>
        <div className="form-grid two">
          <div className="field">
            <label htmlFor="primaryColor">{t('field.primaryColor')}</label>
            <div className="color-field">
              <input
                id="primaryColor"
                type="color"
                value={org.primaryColor}
                onChange={(event) => update('primaryColor', event.target.value)}
              />
              <input
                type="text"
                aria-label={`${t('field.primaryColor')} hex`}
                value={org.primaryColor}
                onChange={(event) => update('primaryColor', event.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="secondaryColor">{t('field.secondaryColor')}</label>
            <div className="color-field">
              <input
                id="secondaryColor"
                type="color"
                value={org.secondaryColor}
                onChange={(event) => update('secondaryColor', event.target.value)}
              />
              <input
                type="text"
                aria-label={`${t('field.secondaryColor')} hex`}
                value={org.secondaryColor}
                onChange={(event) => update('secondaryColor', event.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="form-section" aria-labelledby="details-heading">
        <h3 id="details-heading">{t('settings.details')}</h3>
        <div className="form-grid two">
          {textField('address')}
          {textField('phone', 'tel')}
          {textField('email', 'email')}
          {textField('website', 'url')}
        </div>
      </section>

      <section className="form-section" aria-labelledby="images-heading">
        <h3 id="images-heading">{t('settings.images')}</h3>
        <div className="form-grid three">
          <ImageField
            id="logoUpload"
            label={t('field.logo')}
            value={org.logo}
            onChange={(asset) => update('logo', asset)}
            hint={t('settings.imageHint')}
          />
          <ImageField
            id="signatureUpload"
            label={t('field.signature')}
            value={org.signature}
            onChange={(asset) => update('signature', asset)}
            hint={t('settings.signatureHint')}
          />
          <ImageField
            id="stampUpload"
            label={t('field.stamp')}
            value={org.stamp}
            onChange={(asset) => update('stamp', asset)}
            hint={t('settings.signatureHint')}
          />
        </div>
      </section>

      <section className="form-section" aria-labelledby="language-heading">
        <h3 id="language-heading">{t('settings.language')}</h3>
        <div className="form-grid two">
          <div className="field">
            <label htmlFor="interfaceLang">{t('field.interfaceLang')}</label>
            <select
              id="interfaceLang"
              value={org.interfaceLang}
              onChange={(event) => update('interfaceLang', event.target.value as InterfaceLanguage)}
            >
              <option value="en">{t('interfaceLang.en')}</option>
              <option value="ar">{t('interfaceLang.ar')}</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="cardLangMode">{t('field.cardLangMode')}</label>
            <select
              id="cardLangMode"
              value={org.cardLangMode}
              onChange={(event) => update('cardLangMode', event.target.value as CardLanguageMode)}
            >
              {CARD_LANGUAGE_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {t(`cardLang.${mode}` as TranslationKey)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
    </div>
  );
}
