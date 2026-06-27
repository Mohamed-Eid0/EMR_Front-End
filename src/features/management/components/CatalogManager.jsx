import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import Modal from '../../../components/Modal';
import { useDebounce } from '../../../hooks/useDebounce';
import { useToast } from '../../../context/useToast';
import './CatalogManager.css';

/* Generic catalog manager — used by Diagnoses, Symptoms tabs.
   Renders a category sidebar + items grid + create/edit modals.

   Props:
     icon, titleKey, itemKey ('diagnosis'|'symptom'), nsT
     hooks: { useItems, useCreateItem, useUpdateItem, useRemoveItem,
              useCategories, useCreateCategory } */
export default function CatalogManager({
  icon = 'BookOpenCheck',
  itemKey,
  nsT,
  hooks,
}) {
  const { t, i18n } = useTranslation(['management', 'common']);
  const { showToast } = useToast();
  const lang = i18n.language;

  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('');
  const debounced = useDebounce(search, 250);

  const params = useMemo(() => {
    const p = {};
    if (debounced) p.search = debounced;
    if (activeCat) p.category = activeCat;
    return p;
  }, [debounced, activeCat]);

  const { data: cats, isLoading: catsLoading } = hooks.useCategories();
  const { data: items, isLoading } = hooks.useItems(params);

  const createMut = hooks.useCreateItem();
  const updateMut = hooks.useUpdateItem();
  const removeMut = hooks.useRemoveItem();
  const createCatMut = hooks.useCreateCategory();

  const [editTarget, setEditTarget] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newCatOpen, setNewCatOpen] = useState(false);

  const catList = useMemo(() => cats?.results || cats || [], [cats]);
  const itemList = useMemo(() => items?.results || items || [], [items]);

  const catLabel = (c) => lang === 'ar' ? (c.name_ar || c.name_en) : (c.name_en || c.name_ar);

  const itemsByCat = useMemo(() => {
    const counts = {};
    itemList.forEach((it) => {
      const c = typeof it.category === 'object' ? it.category?.code : it.category;
      counts[c || '__none__'] = (counts[c || '__none__'] || 0) + 1;
    });
    return counts;
  }, [itemList]);

  const onCreate = async (values) => {
    try {
      await createMut.mutateAsync(values);
      showToast(t(`management:${itemKey}_created`), 'success');
      setCreateOpen(false);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onUpdate = async (values) => {
    try {
      await updateMut.mutateAsync({ id: editTarget.id, ...values });
      showToast(t('common:saved'), 'success');
      setEditTarget(null);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onRemove = async (item) => {
    if (!window.confirm(t('management:confirm_deactivate'))) return;
    try {
      await removeMut.mutateAsync({ id: item.id });
      showToast(t('common:saved'), 'success');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onCreateCat = async (values) => {
    try {
      await createCatMut.mutateAsync(values);
      showToast(t('management:category_created'), 'success');
      setNewCatOpen(false);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  return (
    <div className="cat-mgr">
      <aside className="cat-mgr-side">
        <header>
          <h4>{t('management:categories')}</h4>
          <button type="button" onClick={() => setNewCatOpen(true)} title={t('management:new_category')}>
            <Icon name="Plus" size="sm" />
          </button>
        </header>
        <ul>
          <li>
            <button
              type="button"
              className={`cat-row ${!activeCat ? 'is-active' : ''}`}
              onClick={() => setActiveCat('')}
            >
              <Icon name={icon} size="sm" />
              <span>{t('management:all_categories')}</span>
              <span className="cat-count">{itemList.length}</span>
            </button>
          </li>
          {catsLoading && (
            <li><div className="cat-mgr-skel" /></li>
          )}
          {catList.map((c) => (
            <li key={c.id || c.code}>
              <button
                type="button"
                className={`cat-row ${activeCat === c.code ? 'is-active' : ''}`}
                onClick={() => setActiveCat(c.code)}
                title={catLabel(c)}
              >
                <Icon name="Folder" size="sm" />
                <span>{catLabel(c)}</span>
                <span className="cat-count">{itemsByCat[c.code] || 0}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="cat-mgr-main">
        <div className="cat-mgr-toolbar">
          <div className="cat-mgr-search">
            <Icon name="Search" size="sm" />
            <input
              type="search"
              placeholder={t(`management:search_${itemKey}s`)}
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
            {t(`management:new_${itemKey}`)}
          </Button>
        </div>

        {isLoading ? (
          <div className="cat-mgr-loading">{t('common:loading')}</div>
        ) : itemList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Icon name={icon} size="lg" /></div>
            <div className="empty-state-text">{t('management:empty_catalog')}</div>
            <div className="empty-state-subtext">{t(`management:empty_catalog_${itemKey}_hint`)}</div>
          </div>
        ) : (
          <ul className="cat-mgr-grid">
            {itemList.map((it) => (
              <li
                key={it.id}
                className={`cat-mgr-card ${!it.is_active ? 'is-inactive' : ''}`}
              >
                <div className="cat-mgr-card-body">
                  <div className="cat-mgr-card-name">
                    <span className="cat-mgr-card-en">{it.name_en || '—'}</span>
                    <span className="cat-mgr-card-ar" dir="rtl">{it.name_ar || '—'}</span>
                  </div>
                  {it.category && (
                    <span className="cat-mgr-card-cat">
                      <Icon name="Folder" size="xs" />
                      {typeof it.category === 'object' ? catLabel(it.category) : it.category}
                    </span>
                  )}
                </div>
                <div className="cat-mgr-card-actions">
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
                {it.is_active === false && (
                  <span className="cat-mgr-card-pill">{t('management:inactive')}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t(`management:new_${itemKey}`)}
        size="md"
      >
        <CatalogItemForm
          mode="create"
          categories={catList}
          onSubmit={onCreate}
          onCancel={() => setCreateOpen(false)}
          submitting={createMut.isPending}
          nsT={nsT}
        />
      </Modal>

      <Modal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        title={t('common:edit')}
        size="md"
      >
        {editTarget && (
          <CatalogItemForm
            mode="edit"
            categories={catList}
            defaultValues={{
              name_en: editTarget.name_en || '',
              name_ar: editTarget.name_ar || '',
              category: typeof editTarget.category === 'object' ? editTarget.category?.code : editTarget.category || '',
              is_active: editTarget.is_active !== false,
            }}
            onSubmit={onUpdate}
            onCancel={() => setEditTarget(null)}
            submitting={updateMut.isPending}
            nsT={nsT}
          />
        )}
      </Modal>

      <Modal
        isOpen={newCatOpen}
        onClose={() => setNewCatOpen(false)}
        title={t('management:new_category')}
        size="md"
      >
        <CategoryForm
          onSubmit={onCreateCat}
          onCancel={() => setNewCatOpen(false)}
          submitting={createCatMut.isPending}
        />
      </Modal>
    </div>
  );
}

function CatalogItemForm({ mode, categories, defaultValues, onSubmit, onCancel, submitting }) {
  const { t } = useTranslation(['management', 'common']);
  const [values, setValues] = useState({
    code: '',
    name_en: '',
    name_ar: '',
    category: '',
    is_active: true,
    ...defaultValues,
  });

  const setField = (k, v) => setValues((s) => ({ ...s, [k]: v }));

  const handle = (e) => {
    e.preventDefault();
    if (!values.name_en && !values.name_ar) return;
    const payload = { ...values };
    if (mode === 'create' && !payload.code) {
      // auto-derive code from EN name (slug-ish)
      payload.code = (payload.name_en || payload.name_ar)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 50) || `item_${Date.now()}`;
    }
    if (!payload.category) delete payload.category;
    onSubmit(payload);
  };

  return (
    <form className="cat-form" onSubmit={handle}>
      <div className="cat-form-grid">
        <label className="cat-form-field">
          <span><Icon name="Type" size="xs" /> {t('management:name_en')}</span>
          <input
            type="text"
            value={values.name_en}
            onChange={(e) => setField('name_en', e.target.value)}
            placeholder="English name"
            dir="ltr"
          />
        </label>
        <label className="cat-form-field">
          <span><Icon name="Languages" size="xs" /> {t('management:name_ar')}</span>
          <input
            type="text"
            value={values.name_ar}
            onChange={(e) => setField('name_ar', e.target.value)}
            placeholder="الاسم بالعربية"
            dir="rtl"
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

function CategoryForm({ onSubmit, onCancel, submitting }) {
  const { t } = useTranslation(['management', 'common']);
  const [values, setValues] = useState({ code: '', name_en: '', name_ar: '' });

  const handle = (e) => {
    e.preventDefault();
    if (!values.name_en && !values.name_ar) return;
    const payload = { ...values };
    if (!payload.code) {
      payload.code = (payload.name_en || payload.name_ar)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 50);
    }
    onSubmit(payload);
  };

  return (
    <form className="cat-form" onSubmit={handle}>
      <div className="cat-form-grid">
        <label className="cat-form-field">
          <span><Icon name="Type" size="xs" /> {t('management:name_en')}</span>
          <input
            type="text"
            value={values.name_en}
            onChange={(e) => setValues((s) => ({ ...s, name_en: e.target.value }))}
            dir="ltr"
          />
        </label>
        <label className="cat-form-field">
          <span><Icon name="Languages" size="xs" /> {t('management:name_ar')}</span>
          <input
            type="text"
            value={values.name_ar}
            onChange={(e) => setValues((s) => ({ ...s, name_ar: e.target.value }))}
            dir="rtl"
          />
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
          {t('common:create')}
        </Button>
      </div>
    </form>
  );
}
