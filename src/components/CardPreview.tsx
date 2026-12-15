import { useEffect, useRef, useState } from 'react';
import { useApp, useI18n } from '../context/AppContext';
import { renderCard, type RenderOptions } from '../lib/cardRenderer';
import type { CardTemplate, Student } from '../types';
import { Spinner } from './ui';

export function CardPreview({
  student,
  template,
  options,
  className = '',
}: {
  student: Student;
  template: CardTemplate;
  options: Partial<RenderOptions> & Pick<RenderOptions, 'widthMm' | 'heightMm'>;
  className?: string;
}): JSX.Element {
  const { org } = useApp();
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    renderCard(canvas, {
      org,
      student,
      template,
      options: {
        widthMm: options.widthMm,
        heightMm: options.heightMm,
        showQr: options.showQr ?? false,
        pxPerMm: options.pxPerMm ?? 4,
      },
    })
      .catch(() => {
        if (!cancelled) setError(t('error.imageDecode'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [org, student, template, options.widthMm, options.heightMm, options.showQr, options.pxPerMm, t]);

  return (
    <div className={`card-preview ${className}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${t('common.preview')} — ${template.name}`}
        style={{ aspectRatio: `${options.widthMm} / ${options.heightMm}` }}
      />
      {loading ? <span className="preview-loading"><Spinner /></span> : null}
      {error ? <p className="field-error">{error}</p> : null}
    </div>
  );
}
