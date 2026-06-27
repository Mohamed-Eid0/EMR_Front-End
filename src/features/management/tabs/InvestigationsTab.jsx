import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import Modal from '../../../components/Modal';
import { useDebounce } from '../../../hooks/useDebounce';
import { useToast } from '../../../context/useToast';
import {
  useManagementInvestigations,
  useCreateInvestigation,
  useUpdateInvestigation,
  useRemoveInvestigation,
  useInvestigationCategoriesMgmt,
  useCreateInvestigationCategory,
  useInvestigationThresholds,
  useReplaceInvestigationThresholds,
} from '../hooks';
import './InvestigationsTab.css';

export default function InvestigationsTab() {
  const { t, i18n } = useTranslation(['management', 'common']);
  const lang = i18n.language;
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 250);
  const params = useMemo(() => ({ search: debounced || undefined }), [debounced]);

  const { data, isLoading } = useManagementInvestigations(params);
  const { data: cats } = useInvestigationCategoriesMgmt();
  const create = useCreateInvestigation();
  const update = useUpdateInvestigation();
  const remove = useRemoveInvestigation();
  const createCat = useCreateInvestigationCategory();

  const items = useMemo(() => data?.results || data || [], [data]);
  const catList = useMemo(() => cats?.results || cats || [], [cats]);
  const catLabel = (c) => lang === 'ar' ? (c.name_ar || c.name_en) : (c.name_en || c.name_ar);
  const itemLabel = (i) => lang === 'ar' ? (i.name_ar || i.name_en) : (i.name_en || i.name_ar);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [thresholdTarget, setThresholdTarget] = useState(null);
  const [newCatOpen, setNewCatOpen] = useState(false);

  const onCreate = async (values) => {
    try {
      await create.mutateAsync(values);
      showToast(t('management:investigation_created'), 'success');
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

  const onCreateCat = async (values) => {
    try {
      await createCat.mutateAsync(values);
      showToast(t('management:category_created'), 'success');
      setNewCatOpen(false);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  return (
    <div className="inv-mgr">
      <div className="cat-mgr-toolbar">
        <div className="cat-mgr-search">
          <Icon name="Search" size="sm" />
          <input
            type="search"
            placeholder={t('management:search_investigations')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          startIcon={<Icon name="FolderPlus" size="sm" />}
          onClick={() => setNewCatOpen(true)}
        >
          {t('management:new_category')}
        </Button>
        <Button
          variant="primary"
          size="sm"
          startIcon={<Icon name="Plus" size="sm" />}
          onClick={() => setCreateOpen(true)}
        >
          {t('management:new_investigation')}
        </Button>
      </div>

      {isLoading ? (
        <div className="cat-mgr-loading">{t('common:loading')}</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Icon name="FlaskConical" size="lg" /></div>
          <div className="empty-state-text">{t('management:empty_catalog')}</div>
          <div className="empty-state-subtext">{t('management:empty_catalog_investigation_hint')}</div>
        </div>
      ) : (
        <ul className="inv-grid">
          {items.map((it) => (
            <li key={it.id} className={`inv-card ${!it.is_active ? 'is-inactive' : ''}`}>
              <div className="inv-card-head">
                <div className="inv-card-icon"><Icon name="FlaskConical" size="md" /></div>
                <div className="inv-card-head-text">
                  <div className="inv-card-name">{itemLabel(it)}</div>
                  {it.category && (
                    <div className="inv-card-cat">
                      <Icon name="Folder" size="xs" />
                      {typeof it.category === 'object' ? catLabel(it.category) : it.category}
                    </div>
                  )}
                </div>
                <div className="inv-card-actions">
                  <button
                    type="button"
                    onClick={() => setThresholdTarget(it)}
                    title={t('management:thresholds')}
                  >
                    <Icon name="SlidersHorizontal" size="sm" />
                  </button>
                  <button type="button" onClick={() => setEditTarget(it)} title={t('common:edit')}>
                    <Icon name="Pencil" size="sm" />
                  </button>
                  {it.is_active !== false && (
                    <button
                      type="button"
                      onClick={() => onRemove(it)}
                      title={t('management:deactivate')}
                      className="is-danger"
                    >
                      <Icon name="Trash2" size="sm" />
                    </button>
                  )}
                </div>
              </div>
              {(it.fields_schema || []).length > 0 && (
                <ul className="inv-card-fields">
                  {(it.fields_schema || []).map((f, idx) => (
                    <li key={idx}>
                      <Icon name="Hash" size="xs" />
                      <span>{lang === 'ar' ? (f.label_ar || f.label_en) : (f.label_en || f.label_ar)}</span>
                      {f.unit && <span className="inv-card-unit">{f.unit}</span>}
                      <span className={`inv-card-type ${f.type}`}>{f.type}</span>
                    </li>
                  ))}
                </ul>
              )}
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
        title={t('management:new_investigation')}
        subtitle={t('management:new_investigation_subtitle')}
        size="xl"
      >
        <InvestigationForm
          mode="create"
          categories={catList}
          onSubmit={onCreate}
          onCancel={() => setCreateOpen(false)}
          submitting={create.isPending}
        />
      </Modal>

      <Modal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        title={t('common:edit')}
        size="xl"
      >
        {editTarget && (
          <InvestigationForm
            mode="edit"
            categories={catList}
            defaultValues={{
              code: editTarget.code || '',
              name_en: editTarget.name_en || '',
              name_ar: editTarget.name_ar || '',
              category: typeof editTarget.category === 'object' ? editTarget.category?.code : editTarget.category || '',
              fields_schema: editTarget.fields_schema || [],
            }}
            onSubmit={onUpdate}
            onCancel={() => setEditTarget(null)}
            submitting={update.isPending}
          />
        )}
      </Modal>

      <Modal
        isOpen={newCatOpen}
        onClose={() => setNewCatOpen(false)}
        title={t('management:new_category')}
        size="md"
      >
        <CategoryQuickForm
          onSubmit={onCreateCat}
          onCancel={() => setNewCatOpen(false)}
          submitting={createCat.isPending}
        />
      </Modal>

      <Modal
        isOpen={!!thresholdTarget}
        onClose={() => setThresholdTarget(null)}
        title={t('management:thresholds')}
        subtitle={thresholdTarget && itemLabel(thresholdTarget)}
        size="lg"
      >
        {thresholdTarget && (
          <ThresholdsEditor
            key={thresholdTarget.id}
            investigation={thresholdTarget}
            onClose={() => setThresholdTarget(null)}
          />
        )}
      </Modal>
    </div>
  );
}

function CategoryQuickForm({ onSubmit, onCancel, submitting }) {
  const { t } = useTranslation(['management', 'common']);
  const [v, setV] = useState({ code: '', name_en: '', name_ar: '' });
  const handle = (e) => {
    e.preventDefault();
    if (!v.name_en && !v.name_ar) return;
    const payload = { ...v };
    if (!payload.code) {
      payload.code = (payload.name_en || payload.name_ar)
        .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 50);
    }
    onSubmit(payload);
  };
  return (
    <form className="cat-form" onSubmit={handle}>
      <div className="cat-form-grid">
        <label className="cat-form-field">
          <span><Icon name="Type" size="xs" /> {t('management:name_en')}</span>
          <input value={v.name_en} onChange={(e) => setV((s) => ({ ...s, name_en: e.target.value }))} dir="ltr" />
        </label>
        <label className="cat-form-field">
          <span><Icon name="Languages" size="xs" /> {t('management:name_ar')}</span>
          <input value={v.name_ar} onChange={(e) => setV((s) => ({ ...s, name_ar: e.target.value }))} dir="rtl" />
        </label>
      </div>
      <div className="cat-form-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common:cancel')}</Button>
        <Button type="submit" variant="primary" loading={submitting} startIcon={<Icon name="Save" size="sm" />}>
          {t('common:create')}
        </Button>
      </div>
    </form>
  );
}

function InvestigationForm({ mode, categories, defaultValues, onSubmit, onCancel, submitting }) {
  const { t } = useTranslation(['management', 'common']);
  const [values, setValues] = useState({
    code: '',
    name_en: '',
    name_ar: '',
    category: '',
    fields_schema: [],
    ...defaultValues,
  });

  const setField = (k, v) => setValues((s) => ({ ...s, [k]: v }));

  const addRow = () => {
    setValues((s) => ({
      ...s,
      fields_schema: [
        ...s.fields_schema,
        { name: `field_${s.fields_schema.length + 1}`, label_en: '', label_ar: '', unit: '', type: 'number', placeholder: '' },
      ],
    }));
  };

  const updateRow = (idx, key, val) => {
    setValues((s) => ({
      ...s,
      fields_schema: s.fields_schema.map((f, i) => (i === idx ? { ...f, [key]: val } : f)),
    }));
  };

  const removeRow = (idx) => {
    setValues((s) => ({ ...s, fields_schema: s.fields_schema.filter((_, i) => i !== idx) }));
  };

  const handle = (e) => {
    e.preventDefault();
    if (!values.name_en && !values.name_ar) return;
    const payload = { ...values };
    if (!payload.code) {
      payload.code = (payload.name_en || payload.name_ar)
        .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 50);
    }
    if (!payload.category) delete payload.category;
    // strip empty rows
    payload.fields_schema = (payload.fields_schema || []).filter((f) => f.name);
    onSubmit(payload);
  };

  return (
    <form className="cat-form" onSubmit={handle}>
      <div className="cat-form-grid">
        <label className="cat-form-field">
          <span><Icon name="Hash" size="xs" /> {t('management:code')}</span>
          <input
            value={values.code}
            onChange={(e) => setField('code', e.target.value)}
            placeholder={t('management:code_auto_hint')}
            dir="ltr"
            disabled={mode === 'edit'}
          />
        </label>
        <label className="cat-form-field">
          <span><Icon name="Folder" size="xs" /> {t('management:category')}</span>
          <select
            value={values.category}
            onChange={(e) => setField('category', e.target.value)}
          >
            <option value="">{t('management:no_category')}</option>
            {categories.map((c) => (
              <option key={c.code} value={c.code}>{c.name_en} · {c.name_ar}</option>
            ))}
          </select>
        </label>
        <label className="cat-form-field">
          <span><Icon name="Type" size="xs" /> {t('management:name_en')}</span>
          <input value={values.name_en} onChange={(e) => setField('name_en', e.target.value)} dir="ltr" />
        </label>
        <label className="cat-form-field">
          <span><Icon name="Languages" size="xs" /> {t('management:name_ar')}</span>
          <input value={values.name_ar} onChange={(e) => setField('name_ar', e.target.value)} dir="rtl" />
        </label>
      </div>

      <div className="inv-schema">
        <header>
          <h4>{t('management:fields_schema')}</h4>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            startIcon={<Icon name="Plus" size="xs" />}
            onClick={addRow}
          >
            {t('management:add_field')}
          </Button>
        </header>
        {values.fields_schema.length === 0 ? (
          <p className="inv-schema-empty">{t('management:no_fields_yet')}</p>
        ) : (
          <ul className="inv-schema-list">
            {values.fields_schema.map((f, idx) => (
              <li key={idx} className="inv-schema-row">
                <input
                  className="inv-schema-name"
                  placeholder={t('management:field_name')}
                  value={f.name}
                  dir="ltr"
                  onChange={(e) => updateRow(idx, 'name', e.target.value)}
                />
                <input
                  placeholder={t('management:label_en')}
                  value={f.label_en || ''}
                  dir="ltr"
                  onChange={(e) => updateRow(idx, 'label_en', e.target.value)}
                />
                <input
                  placeholder={t('management:label_ar')}
                  value={f.label_ar || ''}
                  dir="rtl"
                  onChange={(e) => updateRow(idx, 'label_ar', e.target.value)}
                />
                <input
                  placeholder={t('management:unit')}
                  value={f.unit || ''}
                  onChange={(e) => updateRow(idx, 'unit', e.target.value)}
                  className="inv-schema-unit"
                />
                <select
                  value={f.type || 'number'}
                  onChange={(e) => updateRow(idx, 'type', e.target.value)}
                  className="inv-schema-type"
                >
                  <option value="number">number</option>
                  <option value="text">text</option>
                </select>
                <button
                  type="button"
                  className="inv-schema-remove"
                  onClick={() => removeRow(idx)}
                  aria-label={t('common:remove')}
                >
                  <Icon name="Trash2" size="sm" />
                </button>
              </li>
            ))}
          </ul>
        )}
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

function ThresholdsEditor({ investigation, onClose }) {
  const { t, i18n } = useTranslation(['management', 'common']);
  const lang = i18n.language;
  const { showToast } = useToast();
  const { data, isLoading } = useInvestigationThresholds(investigation.id);
  const replace = useReplaceInvestigationThresholds();

  const numericFields = useMemo(
    () => (investigation.fields_schema || []).filter((f) => f.type === 'number'),
    [investigation],
  );

  // Loaded-rows from server keyed by data; when data is undefined, render loading.
  if (isLoading) return <p>{t('common:loading')}</p>;

  return (
    <ThresholdsEditorBody
      key={(data?.results || data || []).map((r) => r.field_name + r.min_value + r.max_value).join('|')}
      investigation={investigation}
      numericFields={numericFields}
      serverData={data}
      lang={lang}
      t={t}
      showToast={showToast}
      replace={replace}
      onClose={onClose}
    />
  );
}

function ThresholdsEditorBody({ investigation, numericFields, serverData, lang, t, showToast, replace, onClose }) {
  const initialRows = useMemo(() => {
    const rows = serverData?.results || serverData || [];
    const byName = {};
    rows.forEach((r) => { byName[r.field_name] = r; });
    return numericFields.map((f) => ({
      field_name: f.name,
      label: lang === 'ar' ? (f.label_ar || f.label_en) : (f.label_en || f.label_ar),
      unit: f.unit || '',
      min_value: byName[f.name]?.min_value ?? '',
      max_value: byName[f.name]?.max_value ?? '',
    }));
  }, [numericFields, serverData, lang]);

  const [rows, setRows] = useState(initialRows);

  const onSave = async () => {
    const items = rows
      .filter((r) => r.min_value !== '' || r.max_value !== '')
      .map((r) => ({
        field_name: r.field_name,
        min_value: r.min_value === '' ? null : Number(r.min_value),
        max_value: r.max_value === '' ? null : Number(r.max_value),
      }));
    try {
      await replace.mutateAsync({ id: investigation.id, items });
      showToast(t('common:saved'), 'success');
      onClose();
    } catch (e) {
      const code = e?.code;
      const msg =
        code === 'min_greater_than_max' ? t('management:err_min_gt_max')
        : code === 'unknown_field' ? t('management:err_unknown_field')
        : e?.message || t('common:error');
      showToast(msg, 'error');
    }
  };

  if (numericFields.length === 0) {
    return (
      <div className="thresholds-empty">
        <Icon name="Info" size="md" />
        <p>{t('management:no_numeric_fields')}</p>
      </div>
    );
  }

  return (
    <div className="thresholds-editor">
      <p className="thresholds-hint">
        <Icon name="Info" size="xs" />
        {t('management:thresholds_hint')}
      </p>
      <ul className="thresholds-list">
        {rows.map((r, idx) => (
          <li key={r.field_name} className="thresholds-row">
            <div className="thresholds-row-label">
              <Icon name="Hash" size="xs" />
              <span>{r.label}</span>
              {r.unit && <span className="thresholds-unit">{r.unit}</span>}
            </div>
            <div className="thresholds-row-inputs">
              <label>
                <span>{t('management:threshold_min')}</span>
                <input
                  type="number"
                  step="any"
                  value={r.min_value}
                  onChange={(e) => {
                    const v = e.target.value;
                    setRows((s) => s.map((x, i) => (i === idx ? { ...x, min_value: v } : x)));
                  }}
                />
              </label>
              <label>
                <span>{t('management:threshold_max')}</span>
                <input
                  type="number"
                  step="any"
                  value={r.max_value}
                  onChange={(e) => {
                    const v = e.target.value;
                    setRows((s) => s.map((x, i) => (i === idx ? { ...x, max_value: v } : x)));
                  }}
                />
              </label>
            </div>
          </li>
        ))}
      </ul>
      <div className="cat-form-actions">
        <Button type="button" variant="ghost" onClick={onClose}>{t('common:cancel')}</Button>
        <Button
          type="button"
          variant="primary"
          loading={replace.isPending}
          startIcon={<Icon name="Save" size="sm" />}
          onClick={onSave}
        >
          {t('common:save')}
        </Button>
      </div>
    </div>
  );
}
