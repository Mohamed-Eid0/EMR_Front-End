import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from './Icon';
import './AttachmentUploader.css';

/* AttachmentUploader — drag-and-drop + browse, single-file at a time.
   Props:
     onUpload(file, description) → Promise
     uploading: boolean
     accept?: string             (mime-type list, default images + pdf)
     maxImageMb?: number         (default 15)
     maxOtherMb?: number         (default 10)
*/
export default function AttachmentUploader({
  onUpload,
  uploading = false,
  accept = 'image/*,application/pdf',
  maxImageMb = 15,
  maxOtherMb = 10,
}) {
  const { t } = useTranslation(['clinical', 'common']);
  const inputRef = useRef(null);
  const [hover, setHover] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);
  const [description, setDescription] = useState('');

  const validate = (file) => {
    if (!file) return t('clinical:no_file');
    const isImage = file.type.startsWith('image/');
    const limit = isImage ? maxImageMb : maxOtherMb;
    if (file.size > limit * 1024 * 1024) {
      return t('clinical:file_too_large', { limit });
    }
    return '';
  };

  const handleFile = (file) => {
    const err = validate(file);
    if (err) {
      setError(err);
      setPending(null);
      return;
    }
    setError('');
    setPending(file);
  };

  const onChoose = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setHover(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const submit = async () => {
    if (!pending) return;
    try {
      await onUpload(pending, description);
      setPending(null);
      setDescription('');
      if (inputRef.current) inputRef.current.value = '';
    } catch (e) {
      setError(e?.message || t('common:error'));
    }
  };

  return (
    <div className="att-uploader">
      {!pending ? (
        <label
          className={`att-drop ${hover ? 'is-hover' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setHover(true); }}
          onDragLeave={() => setHover(false)}
          onDrop={onDrop}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={onChoose}
            hidden
          />
          <div className="att-drop-icon">
            <Icon name="UploadCloud" size="xl" />
          </div>
          <div className="att-drop-text">
            <div className="att-drop-title">{t('clinical:drop_or_browse')}</div>
            <div className="att-drop-hint">
              {t('clinical:file_limits', { image: maxImageMb, other: maxOtherMb })}
            </div>
          </div>
        </label>
      ) : (
        <div className="att-pending">
          <div className="att-pending-icon">
            <Icon name={pending.type.startsWith('image/') ? 'Image' : 'FileText'} size="lg" />
          </div>
          <div className="att-pending-info">
            <div className="att-pending-name">{pending.name}</div>
            <div className="att-pending-size">{formatSize(pending.size)}</div>
          </div>
          <button
            type="button"
            className="att-pending-remove"
            onClick={() => { setPending(null); setError(''); }}
            aria-label={t('common:remove')}
          >
            <Icon name="X" size="sm" />
          </button>
        </div>
      )}

      {pending && (
        <input
          type="text"
          className="att-desc"
          placeholder={t('clinical:attachment_description_optional')}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      )}

      {error && <div className="att-error"><Icon name="AlertCircle" size="xs" /> {error}</div>}

      {pending && (
        <button
          type="button"
          className="att-upload-btn"
          onClick={submit}
          disabled={uploading}
        >
          {uploading ? (
            <>
              <Icon name="Loader2" size="sm" className="att-spin" />
              {t('common:loading')}
            </>
          ) : (
            <>
              <Icon name="Upload" size="sm" />
              {t('clinical:upload')}
            </>
          )}
        </button>
      )}
    </div>
  );
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
