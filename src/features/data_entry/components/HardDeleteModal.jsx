import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../components/Modal';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import './HardDeleteModal.css';

/* HardDeleteModal — blocking confirm for permanent patient delete.
   Requires typing the exact patient code OR checking a confirm box. */
export default function HardDeleteModal({ isOpen, patient, onClose, onConfirm, submitting }) {
  const { t } = useTranslation(['dataentry', 'common']);
  const [typed, setTyped] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);

  const expectedCode = patient?.code || '';
  const codeMatches = typed.trim() === expectedCode;
  const canConfirm = codeMatches && acknowledged;

  const handleClose = () => {
    setTyped('');
    setAcknowledged(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t('dataentry:hard_delete_title')} size="md">
      <div className="hd-modal">
        <div className="hd-warning">
          <div className="hd-warning-icon"><Icon name="AlertTriangle" size="xl" /></div>
          <div>
            <h4>{t('dataentry:hard_delete_warning_title')}</h4>
            <p>{t('dataentry:hard_delete_warning_body')}</p>
          </div>
        </div>

        <ul className="hd-cascade">
          {['follow_ups', 'symptoms', 'investigations', 'diagnoses', 'treatments', 'attachments', 'reservations', 'appointments'].map((k) => (
            <li key={k}>
              <Icon name="Trash2" size="xs" />
              <span>{t(`dataentry:cascade_${k}`)}</span>
            </li>
          ))}
        </ul>

        <label className="hd-field">
          <span>{t('dataentry:type_code_to_confirm', { code: expectedCode })}</span>
          <input
            type="text"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={expectedCode}
            dir="ltr"
            autoFocus
            className={codeMatches ? 'is-match' : ''}
          />
        </label>

        <label className="hd-checkbox">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
          />
          <span>{t('dataentry:hard_delete_acknowledge')}</span>
        </label>

        <div className="hd-actions">
          <Button variant="ghost" onClick={handleClose}>{t('common:cancel')}</Button>
          <Button
            variant="danger"
            loading={submitting}
            startIcon={<Icon name="Trash2" size="sm" />}
            onClick={onConfirm}
            disabled={!canConfirm}
          >
            {t('dataentry:permanently_delete')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
