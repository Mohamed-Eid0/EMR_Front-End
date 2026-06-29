import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import SectionCard from '../components/SectionCard';
import AttachmentUploader from '../../../components/shared/AttachmentUploader';
import AttachmentActions from '../../../components/shared/AttachmentActions';
import { useAttachments, useUploadAttachment, useDeleteAttachment } from '../hooks';
import { useToast } from '../../../context/useToast';
import { formatDate } from '../../../utils/formatters';
import './AttachmentsTab.css';

export default function AttachmentsTab({ followUp, canEdit }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const { showToast } = useToast();
  const lang = i18n.language;

  const { data, isLoading } = useAttachments(followUp?.id);
  const upload = useUploadAttachment();
  const remove = useDeleteAttachment();

  const rows = data?.results || data || [];

  const onUpload = async (file, description) => {
    try {
      await upload.mutateAsync({ followUpId: followUp.id, file, description });
      showToast(t('clinical:file_uploaded'), 'success');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
      throw e;
    }
  };

  const onRemove = async (row) => {
    if (!window.confirm(t('clinical:confirm_remove_attachment'))) return;
    try {
      await remove.mutateAsync({ followUpId: followUp.id, id: row.id });
      showToast(t('clinical:file_removed'), 'success');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  return (
    <div className="att-tab">
      {canEdit && (
        <SectionCard
          icon="UploadCloud"
          title={t('clinical:upload_attachment')}
          subtitle={t('clinical:upload_attachment_hint')}
          tone="brand"
        >
          <AttachmentUploader onUpload={onUpload} uploading={upload.isPending} />
        </SectionCard>
      )}

      <SectionCard
        icon="Paperclip"
        title={t('clinical:attachments')}
        subtitle={t('clinical:attachments_hint')}
      >
        {isLoading ? (
          <div className="att-grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="att-tile att-tile-skeleton" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Icon name="FolderOpen" size="lg" /></div>
            <div className="empty-state-text">{t('clinical:no_attachments')}</div>
          </div>
        ) : (
          <ul className="att-grid">
            {rows.map((row) => (
              <li key={row.id} className="att-tile">
                <div className="att-tile-icon">
                  <Icon
                    name={row.is_image || row.mime_type?.startsWith('image/') ? 'Image' : 'FileText'}
                    size="xl"
                  />
                </div>
                <div className="att-tile-body">
                  <div className="att-tile-name" title={row.original_filename || row.file_name || row.name}>
                    {row.original_filename || row.file_name || row.name || row.file?.split('/').pop()}
                  </div>
                  {row.description && (
                    <div className="att-tile-desc">{row.description}</div>
                  )}
                  <div className="att-tile-meta">
                    {(row.file_size ?? row.size_bytes) != null && (
                      <span>{formatSize(row.file_size ?? row.size_bytes)}</span>
                    )}
                    {(row.uploaded_at || row.created_at) && (
                      <span>{formatDate(row.uploaded_at || row.created_at, lang)}</span>
                    )}
                  </div>
                  <div className="att-tile-actions-row">
                    <AttachmentActions followUpId={followUp.id} attachment={row} />
                  </div>
                </div>
                {canEdit && (
                  <button
                    type="button"
                    className="att-tile-remove"
                    onClick={() => onRemove(row)}
                    aria-label={t('common:remove')}
                  >
                    <Icon name="Trash2" size="xs" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
