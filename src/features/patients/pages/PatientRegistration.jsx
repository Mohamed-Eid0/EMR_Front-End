import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import PatientForm from '../components/PatientForm';
import { useToast } from '../../../context/useToast';
import { useAuth } from '../../auth/useAuth';
import { useCreatePatient } from '../hooks';
import { useUiStore } from '../../../stores/uiStore';
import './PatientRegistration.css';

export default function PatientRegistration() {
  const { t } = useTranslation(['patients', 'common']);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { isReceptionist, branch: userBranch } = useAuth();
  const activeBranch = useUiStore((s) => s.activeBranch);
  const create = useCreatePatient();
  const [errorMessage, setErrorMessage] = useState('');

  const needsBranch = !isReceptionist && !activeBranch;

  const handleSubmit = async (values) => {
    setErrorMessage('');
    try {
      const patient = await create.mutateAsync(values);
      showToast(`${t('patients:saved')} · ${patient.code}`, 'success');
      navigate(`/reception/patients/${patient.id}`);
    } catch (e) {
      if (e?.code === 'patient_duplicate_name' || e?.status === 409) {
        const existingCode = e?.fields?.existing_code?.[0];
        setErrorMessage(
          existingCode
            ? t('patients:duplicate_name_with_code', { code: existingCode })
            : t('patients:duplicate_name'),
        );
      } else if (e?.fields && Object.keys(e.fields).length) {
        const first = Object.values(e.fields)[0]?.[0];
        setErrorMessage(first || e.message || t('common:error'));
      } else {
        setErrorMessage(e?.message || t('common:error'));
      }
    }
  };

  return (
    <div className="patient-registration-page">
      <header className="page-header">
        <div className="page-header-inner">
          <Button
            variant="ghost"
            size="sm"
            startIcon={<Icon name="ArrowLeft" size="sm" className="icon-directional" />}
            onClick={() => navigate(-1)}
          >
            {t('patients:back_to_list')}
          </Button>
          <h1 className="page-title">{t('patients:register_title')}</h1>
          <p className="page-subtitle">{t('patients:register_subtitle')}</p>
        </div>
      </header>

      {needsBranch && (
        <div className="patient-branch-warning" role="alert">
          <Icon name="AlertCircle" size="sm" />
          <span>{t('patients:branch_required')}</span>
        </div>
      )}

      <PatientForm
        onSubmit={handleSubmit}
        submitting={create.isPending}
        submitLabel={t('patients:register')}
        showCancel
        onCancel={() => navigate(-1)}
        errorMessage={errorMessage}
        enableDuplicateCheck
      />

      {(isReceptionist && userBranch?.code) && (
        <p className="patient-branch-hint">
          <Icon name="Building2" size="xs" />
          {userBranch.name_en || userBranch.name_ar || userBranch.code}
        </p>
      )}
    </div>
  );
}
