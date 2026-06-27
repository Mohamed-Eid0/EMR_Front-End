import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import Modal from '../../../components/Modal';
import { useDebounce } from '../../../hooks/useDebounce';
import { useToast } from '../../../context/useToast';
import { useTreatmentCatalog, useCreateTreatmentCatalogItem } from '../../treatment/hooks';
import { treatmentCatalogApi } from '../../../api/treatment.api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import './TreatmentsTab.css';

export default function TreatmentsTab() {
  const { t } = useTranslation(['management', 'treatment', 'common']);
  const { showToast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 250);
  const { data, isLoading } = useTreatmentCatalog({ search: debounced || undefined });
  const create = useCreateTreatmentCatalogItem();

  const update = useMutation({
    mutationFn: ({ id, ...payload }) => treatmentCatalogApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['treatment-catalog'] }),
  });

  const remove = useMutation({
    mutationFn: ({ id }) => treatmentCatalogApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['treatment-catalog'] }),
  });

  const items = useMemo(() => data?.results || data || [], [data]);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);

  const onCreate = async (values) => {
    try {
      await create.mutateAsync(values);
      showToast(t('management:treatment_created'), 'success');
      setCreateOpen(false);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onUpdate = async (values) => {
    try {
      await update.mutateAsync({ id: editTarget.id, ...values });
      showToast(t('common:saved'), 'success');
      setEditTarget(null);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onRemove = async (item) => {
    if (!window.confirm(t('management:confirm_deactivate'))) return;
    try {
      await remove.mutateAsync({ id: item.id });
      showToast(t('common:saved'), 'success');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  return (
    <div className="trx-tab">
      <div className="cat-mgr-toolbar">
        <div className="cat-mgr-search">
          <Icon name="Search" size="sm" />
          <input
            type="search"
            placeholder={t('management:search_treatments')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button
          variant="primary"
          size="sm"
          startIcon={<Icon name="Plus" size="sm" />}
          onClick={() => setCreateOpen(true)}
        >
          {t('management:new_treatment')}
        </Button>
      </div>

      {isLoading ? (
        <div className="cat-mgr-loading">{t('common:loading')}</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Icon name="Pill" size="lg" /></div>
          <div className="empty-state-text">{t('management:empty_catalog')}</div>
          <div className="empty-state-subtext">{t('management:empty_catalog_treatment_hint')}</div>
        </div>
      ) : (
        <ul className="trx-grid">
          {items.map((it) => (
            <li key={it.id} className={`trx-card ${!it.is_active ? 'is-inactive' : ''}`}>
              <div className="trx-card-icon">
                <Icon name="Pill" size="md" />
              </div>
              <div className="trx-card-body">
                <div className="trx-card-name">
                  <span className="trx-card-en">{it.name_en || '—'}</span>
                  <span className="trx-card-ar" dir="rtl">{it.name_ar || '—'}</span>
                </div>
                <div className="trx-card-defaults">
                  {it.default_dose && <span><Icon name="Pill" size="xs" /> {it.default_dose}</span>}
                  {it.default_frequency && <span><Icon name="Clock" size="xs" /> {it.default_frequency}</span>}
                  {it.default_duration && <span><Icon name="Calendar" size="xs" /> {it.default_duration}</span>}
                </div>
                {it.default_instructions && (
                  <div className="trx-card-instr">
                    <Icon name="StickyNote" size="xs" /> {it.default_instructions}
                  </div>
                )}
              </div>
              <div className="trx-card-actions">
                <button type="button" onClick={() => setEditTarget(it)} title={t('common:edit')}>
                  <Icon name="Pencil" size="sm" />
                </button>
                {it.is_active !== false && (
                  <button
                    type="button"
                    onClick={() => onRemove(it)}
                    className="is-danger"
                    title={t('management:deactivate')}
                  >
                    <Icon name="Trash2" size="sm" />
                  </button>
                )}
              </div>
              {it.is_active === false && (
                <span className="cat-mgr-card-pill">{t('management:inactive')}</span>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t('management:new_treatment')}
        size="lg"
      >
        <TreatmentForm
          mode="create"
          onSubmit={onCreate}
          onCancel={() => setCreateOpen(false)}
          submitting={create.isPending}
        />
      </Modal>

      <Modal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        title={t('common:edit')}
        size="lg"
      >
        {editTarget && (
          <TreatmentForm
            mode="edit"
            defaultValues={{
              name_en: editTarget.name_en || '',
              name_ar: editTarget.name_ar || '',
              default_dose: editTarget.default_dose || '',
              default_frequency: editTarget.default_frequency || '',
              default_duration: editTarget.default_duration || '',
              default_instructions: editTarget.default_instructions || '',
            }}
            onSubmit={onUpdate}
            onCancel={() => setEditTarget(null)}
            submitting={update.isPending}
          />
        )}
      </Modal>
    </div>
  );
}

function TreatmentForm({ mode, defaultValues, onSubmit, onCancel, submitting }) {
  const { t } = useTranslation(['management', 'treatment', 'common']);
  const [values, setValues] = useState({
    name_en: '', name_ar: '',
    default_dose: '', default_frequency: '', default_duration: '', default_instructions: '',
    ...defaultValues,
  });
  const setField = (k, v) => setValues((s) => ({ ...s, [k]: v }));
  const handle = (e) => {
    e.preventDefault();
    if (!values.name_en && !values.name_ar) return;
    onSubmit(values);
  };

  return (
    <form className="cat-form" onSubmit={handle}>
      <div className="cat-form-grid">
        <label className="cat-form-field">
          <span><Icon name="Type" size="xs" /> {t('management:name_en')}</span>
          <input type="text" value={values.name_en} onChange={(e) => setField('name_en', e.target.value)} dir="ltr" />
        </label>
        <label className="cat-form-field">
          <span><Icon name="Languages" size="xs" /> {t('management:name_ar')}</span>
          <input type="text" value={values.name_ar} onChange={(e) => setField('name_ar', e.target.value)} dir="rtl" />
        </label>
        <label className="cat-form-field">
          <span><Icon name="Pill" size="xs" /> {t('treatment:dose')}</span>
          <input type="text" value={values.default_dose} onChange={(e) => setField('default_dose', e.target.value)} />
        </label>
        <label className="cat-form-field">
          <span><Icon name="Clock" size="xs" /> {t('treatment:frequency')}</span>
          <input type="text" value={values.default_frequency} onChange={(e) => setField('default_frequency', e.target.value)} />
        </label>
        <label className="cat-form-field">
          <span><Icon name="Calendar" size="xs" /> {t('treatment:duration')}</span>
          <input type="text" value={values.default_duration} onChange={(e) => setField('default_duration', e.target.value)} />
        </label>
        <label className="cat-form-field" style={{ gridColumn: '1 / -1' }}>
          <span><Icon name="StickyNote" size="xs" /> {t('treatment:instructions')}</span>
          <input type="text" value={values.default_instructions} onChange={(e) => setField('default_instructions', e.target.value)} />
        </label>
      </div>
      <div className="cat-form-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common:cancel')}</Button>
        <Button
          type="submit"
          variant="primary"
          loading={submitting}
          startIcon={<Icon name="Save" size="sm" />}
        >
          {mode === 'create' ? t('common:create') : t('common:save')}
        </Button>
      </div>
    </form>
  );
}
