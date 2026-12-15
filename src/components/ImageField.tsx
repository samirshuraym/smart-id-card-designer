import { useState } from 'react';
import { useI18n } from '../context/AppContext';
import { readImageFile } from '../lib/image';
import type { ImageAsset } from '../types';

export function ImageField({
  id,
  label,
  value,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  value: ImageAsset | null;
  onChange: (asset: ImageAsset | null) => void;
  hint?: string;
}): JSX.Element {
  const { t } = useI18n();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (file: File | undefined): Promise<void> => {
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      onChange(await readImageFile(file));
    } catch {
      setError(t('settings.invalidImage'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="field image-field">
      <label htmlFor={id}>{label}</label>
      <div className="image-field-row">
        <input
          id={id}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml"
          onChange={(event) => void handleFile(event.target.files?.[0])}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        {value ? (
          <button type="button" className="button ghost small" onClick={() => onChange(null)}>
            {t('settings.removeImage')}
          </button>
        ) : null}
      </div>
      {hint ? (
        <small id={`${id}-hint`} className="field-hint">
          {hint}
        </small>
      ) : null}
      {loading ? <small className="field-hint">{t('common.loading')}</small> : null}
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
      {value ? (
        <div className="image-thumb">
          <img src={value.dataUrl} alt={label} />
          <small>{value.name}</small>
        </div>
      ) : null}
    </div>
  );
}
