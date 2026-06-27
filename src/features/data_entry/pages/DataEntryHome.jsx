import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import SectionCard from '../../clinical/components/SectionCard';
import { branchesApi } from '../../../api/branches.api';
import { useCheckDataEntryPatient, useCreateDataEntryPatient } from '../hooks';
import { useToast } from '../../../context/useToast';
import PatientForm from '../../patients/components/PatientForm';
import './DataEntryHome.css';

/* DataEntryHome — Step 1 wizard: clinic + 5-section name → existence probe → branch (existing/create). */
export default function DataEntryHome() {
  const { t, i18n } = useTranslation(['dataentry', 'patients', 'common']);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const lang = i18n.language;

  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: branchesApi.list,
    staleTime: Infinity,
  });
  const check = useCheckDataEntryPatient();
  const createPatient = useCreateDataEntryPatient();

  const [branch, setBranch] = useState('');
  const [names, setNames] = useState({ name_1: '', name_2: '', name_3: '', name_4: '', name_5: '' });
  const [result, setResult] = useState(null);
  const [showCreate, setShowCreate] = useState(false);

  const branchLabel = (b) => lang === 'ar' ? (b.name_ar || b.name_en) : (b.name_en || b.name_ar);

  const allNamesFilled = Object.values(names).filter((v) => v.trim()).length >= 2;
  const canCheck = !!branch && allNamesFilled;

  const onCheck = async (e) => {
    e?.preventDefault?.();
    if (!canCheck) return;
    try {
      const data = await check.mutateAsync({ branch, ...names });
      setResult(data);
      if (!data?.exists) setShowCreate(false);
    } catch (e2) {
      showToast(e2?.message || t('common:error'), 'error');
    }
  };

  const onCreatePatient = async (values) => {
    try {
      const payload = { ...values, branch };
      const patient = await createPatient.mutateAsync(payload);
      showToast(t('dataentry:patient_created', { code: patient.code }), 'success');
      navigate(`/data-entry/patients/${patient.id}`);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  return (
    <div className="de-home">
      <header className="page-header">
        <div className="page-header-inner">
          <h1 className="page-title">{t('dataentry:title')}</h1>
          <p className="page-subtitle">{t('dataentry:subtitle')}</p>
        </div>
      </header>

      {!showCreate ? (
        <>
          <SectionCard
            icon="Search"
            title={t('dataentry:find_patient')}
            subtitle={t('dataentry:find_patient_hint')}
            tone="brand"
          >
            <form className="de-form" onSubmit={onCheck}>
              <label className="de-field">
                <span><Icon name="Building2" size="xs" /> {t('dataentry:clinic')}</span>
                <select value={branch} onChange={(e) => setBranch(e.target.value)} required>
                  <option value="">{t('common:select')}</option>
                  {(branches || []).map((b) => (
                    <option key={b.code} value={b.code}>{branchLabel(b)} ({b.code})</option>
                  ))}
                </select>
              </label>

              <div className="de-name-grid">
                {[1, 2, 3, 4, 5].map((i) => (
                  <label key={i} className="de-field">
                    <span>{t(`patients:name_section_${i}`)}</span>
                    <input
                      type="text"
                      value={names[`name_${i}`]}
                      onChange={(e) => setNames((s) => ({ ...s, [`name_${i}`]: e.target.value }))}
                    />
                  </label>
                ))}
              </div>

              <div className="de-form-actions">
                <Button
                  type="submit"
                  variant="primary"
                  loading={check.isPending}
                  startIcon={<Icon name="Search" size="sm" />}
                  disabled={!canCheck}
                >
                  {t('dataentry:check_patient')}
                </Button>
              </div>
            </form>
          </SectionCard>

          {result && (
            <SectionCard
              icon={result.exists ? 'UserCheck' : 'UserPlus'}
              title={result.exists ? t('dataentry:existing_patient') : t('dataentry:no_match')}
              subtitle={result.exists ? t('dataentry:existing_hint') : t('dataentry:no_match_hint')}
              tone={result.exists ? 'brand' : 'warning'}
            >
              {result.exists && result.patient ? (
                <div className="de-existing">
                  <div className="de-existing-avatar" aria-hidden>
                    {(result.patient.full_name || '?').trim().charAt(0).toUpperCase()}
                  </div>
                  <div className="de-existing-body">
                    <div className="de-existing-name">{result.patient.full_name}</div>
                    <div className="de-existing-meta">
                      <code className="patient-code">{result.patient.code}</code>
                      {result.patient.branch && (
                        <span>
                          <Icon name="Building2" size="xs" />
                          {typeof result.patient.branch === 'object'
                            ? branchLabel(result.patient.branch)
                            : result.patient.branch}
                        </span>
                      )}
                      {result.patient.follow_ups_count != null && (
                        <span>
                          <Icon name="History" size="xs" />
                          {t('dataentry:follow_ups_count', { count: result.patient.follow_ups_count })}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="primary"
                    endIcon={<Icon name="ChevronRight" size="xs" className="icon-directional" />}
                    onClick={() => navigate(`/data-entry/patients/${result.patient.id}`)}
                  >
                    {t('dataentry:add_follow_up')}
                  </Button>
                </div>
              ) : (
                <div className="de-empty">
                  <p>{t('dataentry:no_match_description')}</p>
                  <Button
                    variant="primary"
                    startIcon={<Icon name="UserPlus" size="sm" />}
                    onClick={() => setShowCreate(true)}
                  >
                    {t('dataentry:create_patient')}
                  </Button>
                </div>
              )}
            </SectionCard>
          )}
        </>
      ) : (
        <SectionCard
          icon="UserPlus"
          title={t('dataentry:create_patient_title')}
          subtitle={t('dataentry:create_patient_subtitle', { branch })}
          tone="brand"
          action={
            <Button
              variant="ghost"
              size="sm"
              startIcon={<Icon name="ArrowLeft" size="sm" className="icon-directional" />}
              onClick={() => setShowCreate(false)}
            >
              {t('common:back')}
            </Button>
          }
        >
          <PatientForm
            defaultValues={{ ...names }}
            onSubmit={onCreatePatient}
            submitting={createPatient.isPending}
            submitLabel={t('dataentry:create_and_continue')}
          />
        </SectionCard>
      )}
    </div>
  );
}
