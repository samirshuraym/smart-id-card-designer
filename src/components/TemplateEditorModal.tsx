import { useEffect, useRef } from 'react';
import { useI18n } from '../context/AppContext';
import type { CardTemplate } from '../types';
import { TemplateEditor } from './TemplateEditor';

export function TemplateEditorModal({
  template,
  onChange,
  onClose,
}: {
  template: CardTemplate;
  onChange: (next: CardTemplate) => void;
  onClose: () => void;
}): JSX.Element {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    dialogRef.current?.focus();
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        className="modal modal-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-editor-title"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="template-editor-title">{t('designer.adjust')} — {template.name}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label={t('common.close')}>
            ×
          </button>
        </div>
        <TemplateEditor template={template} onChange={onChange} />
        <div className="modal-actions">
          <button type="button" className="button primary" onClick={onClose}>
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
}
