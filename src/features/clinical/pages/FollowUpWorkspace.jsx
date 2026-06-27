import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import Tabs from '../../../components/shared/Tabs';
import Icon from '../../../components/shared/Icon';
import { useAuth } from '../../auth/useAuth';
import { useToast } from '../../../context/useToast';
import { useFollowUp, useCompleteFollowUp } from '../hooks';
import EncounterHeader from '../components/EncounterHeader';
import VitalsTab from '../tabs/VitalsTab';
import SymptomsTab from '../tabs/SymptomsTab';
import InvestigationsTab from '../tabs/InvestigationsTab';
import DiagnosesTab from '../tabs/DiagnosesTab';
import NotesTab from '../tabs/NotesTab';
import AttachmentsTab from '../tabs/AttachmentsTab';
import TreatmentTab from '../../treatment/TreatmentTab';
import './FollowUpWorkspace.css';

export default function FollowUpWorkspace({ initialTab }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation(['clinical', 'common', 'treatment']);
  const { role, isDoctor, isAdmin, isAssistant } = useAuth();
  const { showToast } = useToast();
  const { data: followUp, isLoading, isError, error } = useFollowUp(id);
  const complete = useCompleteFollowUp();

  const counts = useMemo(() => ({
    symptoms: followUp?.symptoms?.length || 0,
    investigations: followUp?.investigations?.length || 0,
    diagnoses: followUp?.diagnoses?.length || 0,
    notes: (followUp?.assistant_notes?.length || 0) + (followUp?.doctor_notes?.length || 0),
    attachments: followUp?.attachments?.length || 0,
    treatment: followUp?.treatment?.items?.length || 0,
  }), [followUp]);

  const showTreatment = isDoctor || isAdmin;

  const canEdit = !!followUp && followUp.status !== 'completed' && (isDoctor || isAdmin || isAssistant);
  const canComplete = isDoctor || isAdmin;

  const onComplete = async () => {
    if (!window.confirm(t('clinical:confirm_complete'))) return;
    try {
      await complete.mutateAsync({ id });
      showToast(t('clinical:visit_completed'), 'success');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="fw-loading">
        <div className="fw-loading-hero" />
        <div className="fw-loading-tabs" />
      </div>
    );
  }

  if (isError || !followUp) {
    return (
      <div className="card empty-state">
        <div className="empty-state-icon"><Icon name="FileWarning" size="lg" /></div>
        <div className="empty-state-text">{error?.message || t('common:error_loading')}</div>
      </div>
    );
  }

  const tabs = [
    { key: 'vitals',         label: t('clinical:tab_vitals'),         icon: 'Activity' },
    { key: 'symptoms',       label: t('clinical:tab_symptoms'),       icon: 'Stethoscope',  badge: counts.symptoms || null },
    { key: 'investigations', label: t('clinical:tab_investigations'), icon: 'FlaskConical', badge: counts.investigations || null },
    { key: 'diagnoses',      label: t('clinical:tab_diagnoses'),      icon: 'ClipboardList',badge: counts.diagnoses || null },
    { key: 'treatment',      label: t('treatment:tab_label'),         icon: 'Pill',         badge: counts.treatment || null, hidden: !showTreatment },
    { key: 'notes',          label: t('clinical:tab_notes'),          icon: 'MessageSquare',badge: counts.notes || null },
    { key: 'attachments',    label: t('clinical:tab_attachments'),    icon: 'Paperclip',    badge: counts.attachments || null },
  ];

  const onBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate(isAssistant ? '/assistant' : '/doctor');
  };

  return (
    <div className="fw-page">
      <EncounterHeader
        followUp={followUp}
        onBack={onBack}
        onComplete={onComplete}
        canComplete={canComplete}
      />

      <Tabs tabs={tabs} defaultKey={initialTab}>
        {(active) => {
          switch (active) {
            case 'vitals':         return <VitalsTab followUp={followUp} canEdit={canEdit} />;
            case 'symptoms':       return <SymptomsTab followUp={followUp} canEdit={canEdit} />;
            case 'investigations': return <InvestigationsTab followUp={followUp} canEdit={canEdit} />;
            case 'diagnoses':      return <DiagnosesTab followUp={followUp} canEdit={canEdit} role={role} />;
            case 'treatment':      return showTreatment ? <TreatmentTab followUp={followUp} /> : null;
            case 'notes':          return <NotesTab followUp={followUp} role={role} />;
            case 'attachments':    return <AttachmentsTab followUp={followUp} canEdit={canEdit} />;
            default: return null;
          }
        }}
      </Tabs>
    </div>
  );
}
