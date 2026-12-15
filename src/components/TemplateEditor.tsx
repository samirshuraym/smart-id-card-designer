import { useState } from 'react';
import { FIELD_KEYS } from '../constants';
import { useI18n } from '../context/AppContext';
import type { TranslationKey } from '../i18n/translations';
import { deepClone } from '../lib/utils';
import type { CardGeometry, CardTemplate, FieldKey, FontChoice, TextAlign } from '../types';

function NumberField({
  label,
  value,
  min,
  max,
  step = 0.1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}): JSX.Element {
  return (
    <div className="field compact">
      <label>{label}</label>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (Number.isFinite(next)) onChange(Math.min(max, Math.max(min, next)));
        }}
      />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}): JSX.Element {
  return (
    <div className="field compact">
      <label>{label}</label>
      <div className="color-field">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'} onChange={(event) => onChange(event.target.value)} />
        <input type="text" value={value} onChange={(event) => onChange(event.target.value)} />
      </div>
    </div>
  );
}

export function TemplateEditor({
  template,
  onChange,
}: {
  template: CardTemplate;
  onChange: (next: CardTemplate) => void;
}): JSX.Element {
  const { t } = useI18n();
  const [fieldKey, setFieldKey] = useState<FieldKey>('nameAr');

  const replace = (updater: (draft: CardTemplate) => void): void => {
    const draft = deepClone(template);
    updater(draft);
    onChange(draft);
  };

  const updateField = (patch: Partial<CardTemplate['geometry']['fields'][FieldKey]>): void => {
    replace((draft) => {
      draft.geometry.fields[fieldKey] = { ...draft.geometry.fields[fieldKey], ...patch };
    });
  };

  const updateGeometry = (patch: Partial<CardGeometry>): void => {
    replace((draft) => {
      Object.assign(draft.geometry, patch);
    });
  };

  const style = template.geometry.fields[fieldKey];

  return (
    <div className="template-editor">
      <div className="field">
        <label htmlFor="editor-field">{t('designer.field')}</label>
        <select id="editor-field" value={fieldKey} onChange={(event) => setFieldKey(event.target.value as FieldKey)}>
          {FIELD_KEYS.map((key) => (
            <option key={key} value={key}>
              {t(`field.${key}` as TranslationKey)} {template.geometry.fields[key].visible ? '•' : ''}
            </option>
          ))}
        </select>
      </div>

      <div className="editor-grid">
        <NumberField label={t('designer.x')} value={style.x} min={0} max={85.6} onChange={(x) => updateField({ x })} />
        <NumberField label={t('designer.y')} value={style.y} min={0} max={54} onChange={(y) => updateField({ y })} />
        <NumberField label={t('designer.w')} value={style.w} min={1} max={85.6} onChange={(w) => updateField({ w })} />
        <NumberField label={t('designer.h')} value={style.h} min={1} max={54} onChange={(h) => updateField({ h })} />
        <NumberField label={t('designer.fontSize')} value={style.fontSize} min={1} max={14} step={0.1} onChange={(fontSize) => updateField({ fontSize })} />
        <NumberField label={t('designer.weight')} value={style.weight} min={300} max={900} step={100} onChange={(weight) => updateField({ weight })} />
      </div>

      <div className="editor-grid">
        <div className="field compact">
          <label htmlFor="editor-align">{t('designer.align')}</label>
          <select id="editor-align" value={style.align} onChange={(event) => updateField({ align: event.target.value as TextAlign })}>
            <option value="start">{t('designer.start')}</option>
            <option value="center">{t('designer.center')}</option>
            <option value="end">{t('designer.end')}</option>
          </select>
        </div>
        <div className="field compact">
          <label htmlFor="editor-font">{t('designer.font')}</label>
          <select id="editor-font" value={style.font} onChange={(event) => updateField({ font: event.target.value as FontChoice })}>
            <option value="auto">{t('designer.auto')}</option>
            <option value="arabic">{t('cardLang.ar')}</option>
            <option value="latin">{t('cardLang.en')}</option>
          </select>
        </div>
        <NumberField label={t('designer.maxLines')} value={style.maxLines} min={1} max={2} step={1} onChange={(value) => updateField({ maxLines: value === 2 ? 2 : 1 })} />
        <ColorField label={t('designer.color')} value={style.color} onChange={(color) => updateField({ color })} />
      </div>

      <div className="check-row">
        <label>
          <input type="checkbox" checked={style.visible} onChange={(event) => updateField({ visible: event.target.checked })} />
          {t('designer.visible')}
        </label>
        <label>
          <input type="checkbox" checked={style.showLabel} onChange={(event) => updateField({ showLabel: event.target.checked })} />
          {t('designer.showLabel')}
        </label>
      </div>

      <h4>{t('settings.branding')}</h4>
      <div className="editor-grid">
        <ColorField label={t('designer.background')} value={template.geometry.background} onChange={(background) => updateGeometry({ background })} />
        <ColorField label={t('designer.surface')} value={template.geometry.surface} onChange={(surface) => updateGeometry({ surface })} />
        <ColorField label={t('designer.accent')} value={template.geometry.accent} onChange={(accent) => updateGeometry({ accent })} />
        <ColorField label={t('designer.secondary')} value={template.geometry.secondaryAccent} onChange={(secondaryAccent) => updateGeometry({ secondaryAccent })} />
        <ColorField label={t('designer.textColor')} value={template.geometry.text} onChange={(text) => updateGeometry({ text })} />
        <ColorField label={t('designer.borderColor')} value={template.geometry.border} onChange={(border) => updateGeometry({ border })} />
      </div>
      <p className="field-hint">{t('designer.adjustHint')}</p>
    </div>
  );
}
