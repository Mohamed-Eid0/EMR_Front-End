import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../components/shared/Icon';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import SectionCard from '../clinical/components/SectionCard';
import TreatmentItemRow from './components/TreatmentItemRow';
import CatalogPicker from './components/CatalogPicker';
import TreatmentHistory from './components/TreatmentHistory';
import {
  useTreatment,
  useReplaceTreatment,
  useCarryForwardTreatment,
} from './hooks';
import { useToast } from '../../context/useToast';
import { downloadTreatmentPdf, printTreatment } from './pdf/treatmentPdf';
import './TreatmentTab.css';

/* TreatmentTab — doctor's prescription workbench for the current follow-up. */
export default function TreatmentTab({ followUp }) {
  const { t, i18n } = useTranslation(['treatment', 'common']);
  const { showToast } = useToast();
  const lang = i18n.language;

  const { data: treatment, isLoading } = useTreatment(followUp?.id);
  const replace = useReplaceTreatment();
  const carryForward = useCarryForwardTreatment();

  // Form re-mounts when treatment.id changes (or null→loaded) so initial items
  // are derived from server data without a setState-in-effect.
  const formKey = treatment?.id || 'empty';

  return (
    <TreatmentTabForm
      key={formKey}
      followUp={followUp}
      treatment={treatment}
      isLoading={isLoading}
      replace={replace}
      carryForward={carryForward}
      lang={lang}
      t={t}
      showToast={showToast}
    />
  );
}

function TreatmentTabForm({
  followUp,
  treatment,
  isLoading,
  replace,
  carryForward,
  lang,
  t,
  showToast,
}) {
  const initialItems = useMemo(
    () =>
      (treatment?.items || []).map((it) => ({
        name: it.name_snapshot || '',
        dose: it.dose || '',
        frequency: it.frequency || '',
        duration: it.duration || '',
        instructions: it.instructions || '',
      })),
    [treatment],
  );

  const [items, setItems] = useState(initialItems);
  const [dirty, setDirty] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const setItem = (idx, next) => {
    setItems((arr) => arr.map((it, i) => (i === idx ? next : it)));
    setDirty(true);
  };
  const removeItem = (idx) => {
    setItems((arr) => arr.filter((_, i) => i !== idx));
    setDirty(true);
  };
  const moveItem = (from, to) => {
    setItems((arr) => {
      const copy = [...arr];
      const [it] = copy.splice(from, 1);
      copy.splice(to, 0, it);
      return copy;
    });
    setDirty(true);
  };

  const addBlank = () => {
    setItems((arr) => [...arr, { name: '', dose: '', frequency: '', duration: '', instructions: '' }]);
    setDirty(true);
  };

  const addFromCatalog = (incoming) => {
    setItems((arr) => [...arr, ...incoming]);
    setPickerOpen(false);
    setDirty(true);
  };

  const onSave = async () => {
    const cleaned = items
      .map((it, i) => ({
        name: (it.name || '').trim(),
        dose: it.dose || '',
        frequency: it.frequency || '',
        duration: it.duration || '',
        instructions: it.instructions || '',
        order: i,
      }))
      .filter((it) => it.name);
    if (cleaned.length === 0) {
      showToast(t('treatment:need_at_least_one'), 'error');
      return;
    }
    try {
      await replace.mutateAsync({ followUpId: followUp.id, items: cleaned });
      setDirty(false);
      showToast(t('treatment:saved'), 'success');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onCarryForward = async () => {
    try {
      await carryForward.mutateAsync({ followUpId: followUp.id });
      showToast(t('treatment:carried_forward'), 'success');
      setDirty(false);
    } catch (e) {
      const code = e?.code;
      const msg =
        code === 'no_prior_treatment' ? t('treatment:err_no_prior')
        : code === 'treatment_already_present' ? t('treatment:err_already_present')
        : e?.message || t('common:error');
      showToast(msg, 'error');
    }
  };

  const onDownloadPdf = () => {
    downloadTreatmentPdf({
      patient: followUp.patient,
      branch: followUp.branch || followUp.patient?.branch,
      encounterDate: followUp.encounter_date,
      items,
      version: treatment?.version,
      lang,
    }).catch((e) => showToast(e?.message || t('common:error'), 'error'));
  };

  const onPrint = () => printTreatment({
    patient: followUp.patient,
    branch: followUp.branch || followUp.patient?.branch,
    encounterDate: followUp.encounter_date,
    items,
    lang,
  });

  const existingNames = useMemo(() => items.map((it) => it.name).filter(Boolean), [items]);

  const isLocked = followUp?.status === 'completed';
  const hasPrior = !!followUp?.patient?.total_visits && followUp.patient.total_visits > 0 && !treatment;

  return (
    <div className="tt-root">
      <SectionCard
        icon="Pill"
        title={t('treatment:current_prescription')}
        subtitle={treatment
          ? t('treatment:prescription_meta', {
              version: treatment.version,
              by: treatment.prescribed_by?.full_name || '',
            })
          : t('treatment:no_prescription_yet')}
        tone="brand"
        action={
          <div className="tt-action-row">
            <Button
              variant="ghost"
              size="sm"
              startIcon={<Icon name="Printer" size="sm" />}
              onClick={onPrint}
              disabled={items.length === 0}
            >
              {t('treatment:print')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              startIcon={<Icon name="Download" size="sm" />}
              onClick={onDownloadPdf}
              disabled={items.length === 0}
            >
              {t('treatment:download_pdf')}
            </Button>
          </div>
        }
      >
        {isLoading ? (
          <div className="tt-loading">{t('common:loading')}</div>
        ) : (
          <>
            {hasPrior && (
              <div className="tt-cta">
                <div>
                  <Icon name="Copy" size="sm" />
                  <strong>{t('treatment:carry_forward_cta_title')}</strong>
                  <p>{t('treatment:carry_forward_cta_hint')}</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={carryForward.isPending}
                  startIcon={<Icon name="ClipboardPaste" size="sm" />}
                  onClick={onCarryForward}
                >
                  {t('treatment:carry_forward_btn')}
                </Button>
              </div>
            )}

            {items.length === 0 ? (
              <div className="tt-empty">
                <Icon name="PillBottle" size="xl" className="tt-empty-icon" />
                <p>{t('treatment:no_items_yet')}</p>
                <div className="tt-empty-actions">
                  <Button
                    variant="primary"
                    startIcon={<Icon name="Library" size="sm" />}
                    onClick={() => setPickerOpen(true)}
                  >
                    {t('treatment:pick_from_catalog')}
                  </Button>
                  <Button
                    variant="ghost"
                    startIcon={<Icon name="Plus" size="sm" />}
                    onClick={addBlank}
                  >
                    {t('treatment:add_blank_item')}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <ul className="tt-items">
                  {items.map((it, idx) => (
                    <TreatmentItemRow
                      key={idx}
                      item={it}
                      index={idx}
                      total={items.length}
                      onChange={(next) => setItem(idx, next)}
                      onRemove={removeItem}
                      onMove={moveItem}
                    />
                  ))}
                </ul>

                <div className="tt-row-actions">
                  <Button
                    variant="secondary"
                    size="sm"
                    startIcon={<Icon name="Library" size="sm" />}
                    onClick={() => setPickerOpen(true)}
                  >
                    {t('treatment:add_from_catalog')}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    startIcon={<Icon name="Plus" size="sm" />}
                    onClick={addBlank}
                  >
                    {t('treatment:add_blank_item')}
                  </Button>
                </div>

                <div className="tt-save-row">
                  {dirty && (
                    <span className="tt-dirty-pill">
                      <Icon name="AlertCircle" size="xs" />
                      {t('treatment:unsaved_changes')}
                    </span>
                  )}
                  <Button
                    variant="primary"
                    loading={replace.isPending}
                    startIcon={<Icon name="Save" size="sm" />}
                    onClick={onSave}
                    disabled={isLocked || !dirty}
                  >
                    {t('treatment:save_prescription')}
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      </SectionCard>

      <SectionCard
        icon="History"
        title={t('treatment:history_title')}
        subtitle={t('treatment:history_hint')}
      >
        <TreatmentHistory patientId={followUp?.patient?.id} />
      </SectionCard>

      <Modal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title={t('treatment:catalog_picker_title')}
        subtitle={t('treatment:catalog_picker_subtitle')}
        size="lg"
      >
        <CatalogPicker
          existingNames={existingNames}
          onAdd={addFromCatalog}
          onClose={() => setPickerOpen(false)}
        />
      </Modal>
    </div>
  );
}
