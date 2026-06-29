import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from './Icon';
import { attachmentsApi } from '../../api/clinical.api';
import { useToast } from '../../context/useToast';
import './AttachmentActions.css';

/* View + Download buttons for a single attachment row.
   Because the backend serves attachments behind JWT auth, we fetch through
   the authenticated axios client and turn the response into a Blob URL.
   Images open in an inline modal; everything else opens in a new tab. */
export default function AttachmentActions({ followUpId, attachment, compact = false }) {
  const { t } = useTranslation(['clinical', 'common']);
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const isImage =
    attachment?.is_image || (attachment?.mime_type || '').startsWith('image/');

  const filename =
    attachment?.original_filename ||
    attachment?.file_name ||
    attachment?.name ||
    'file';

  const fetchBlobUrl = async () => {
    const blob = await attachmentsApi.fetchBlob(followUpId, attachment.id);
    return URL.createObjectURL(blob);
  };

  const onView = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const url = await fetchBlobUrl();
      if (isImage) {
        setPreview({ url, name: filename });
      } else {
        // PDFs and other browser-renderable types — let the browser handle it.
        // The blob URL stays valid until the tab closes.
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const onDownload = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const url = await fetchBlobUrl();
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      // Revoke after the download has had a chance to start.
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const closePreview = () => {
    if (preview?.url) URL.revokeObjectURL(preview.url);
    setPreview(null);
  };

  return (
    <>
      <div className={`att-actions ${compact ? 'att-actions-compact' : ''}`}>
        <button
          type="button"
          className="att-action att-action-view"
          onClick={onView}
          disabled={busy}
          aria-label={t('clinical:view_file', { defaultValue: 'View' })}
          title={t('clinical:view_file', { defaultValue: 'View' })}
        >
          <Icon name={isImage ? 'Image' : 'ExternalLink'} size="xs" />
          {!compact && <span>{t('clinical:view_file', { defaultValue: 'View' })}</span>}
        </button>
        <button
          type="button"
          className="att-action att-action-download"
          onClick={onDownload}
          disabled={busy}
          aria-label={t('clinical:download_file', { defaultValue: 'Download' })}
          title={t('clinical:download_file', { defaultValue: 'Download' })}
        >
          <Icon name="Download" size="xs" />
          {!compact && <span>{t('clinical:download_file', { defaultValue: 'Download' })}</span>}
        </button>
      </div>

      {preview && (
        <div
          className="att-preview-backdrop"
          onClick={closePreview}
          role="dialog"
          aria-modal="true"
        >
          <div className="att-preview-card" onClick={(e) => e.stopPropagation()}>
            <header className="att-preview-head">
              <span className="att-preview-name" title={preview.name}>
                <Icon name="Image" size="sm" />
                {preview.name}
              </span>
              <div className="att-preview-actions">
                <button
                  type="button"
                  className="att-preview-btn"
                  onClick={onDownload}
                  aria-label={t('clinical:download_file', { defaultValue: 'Download' })}
                  disabled={busy}
                >
                  <Icon name="Download" size="sm" />
                </button>
                <button
                  type="button"
                  className="att-preview-btn"
                  onClick={closePreview}
                  aria-label={t('common:close')}
                >
                  <Icon name="X" size="sm" />
                </button>
              </div>
            </header>
            <div className="att-preview-body">
              <img src={preview.url} alt={preview.name} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
