import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import { useCrossBranchSearch } from '../../patients/hooks';
import { useToast } from '../../../context/useToast';
import { formatDate } from '../../../utils/formatters';
import './CrossBranchSearch.css';

/* CrossBranchSearch — receptionist-only modal that searches across all branches.
   Either by exact patient code (BA-7) OR by full 5-section name (all 5 required). */
export default function CrossBranchSearch({ onPick, onCancel }) {
  const { t, i18n } = useTranslation(['reservations', 'patients', 'common']);
  const { showToast } = useToast();
  const lang = i18n.language;
  const [mode, setMode] = useState('code');
  const [code, setCode] = useState('');
  const [names, setNames] = useState({ name_1: '', name_2: '', name_3: '', name_4: '', name_5: '' });
  const [results, setResults] = useState(null);
  const search = useCrossBranchSearch();

  const onSearch = async (e) => {
    e?.preventDefault?.();
    const params = mode === 'code'
      ? { code: code.trim().toUpperCase() }
      : { ...names };

    if (mode === 'code' && !params.code) {
      showToast(t('reservations:cross_branch_need_code'), 'error');
      return;
    }
    if (mode === 'name' && Object.values(names).some((v) => !v.trim())) {
      showToast(t('reservations:cross_branch_need_all_names'), 'error');
      return;
    }

    try {
      const data = await search.mutateAsync(params);
      setResults(data?.matches || data?.results || []);
    } catch (e2) {
      const msg = e2?.status === 429
        ? t('reservations:cross_branch_throttled')
        : e2?.status === 400
          ? t('reservations:cross_branch_be_specific')
          : e2?.message || t('common:error');
      showToast(msg, 'error');
    }
  };

  const branchLabel = (b) => b ? (lang === 'ar' ? (b.name_ar || b.name_en) : (b.name_en || b.name_ar)) : '';

  return (
    <div className="cbs">
      <div className="cbs-warn">
        <Icon name="ShieldAlert" size="sm" />
        <div>
          <strong>{t('reservations:cross_branch_audited_title')}</strong>
          <p>{t('reservations:cross_branch_audited_hint')}</p>
        </div>
      </div>

      <div className="cbs-mode">
        <button
          type="button"
          className={`cbs-mode-btn ${mode === 'code' ? 'is-active' : ''}`}
          onClick={() => { setMode('code'); setResults(null); }}
        >
          <Icon name="Hash" size="sm" />
          {t('reservations:cross_branch_by_code')}
        </button>
        <button
          type="button"
          className={`cbs-mode-btn ${mode === 'name' ? 'is-active' : ''}`}
          onClick={() => { setMode('name'); setResults(null); }}
        >
          <Icon name="User" size="sm" />
          {t('reservations:cross_branch_by_name')}
        </button>
      </div>

      <form className="cbs-form" onSubmit={onSearch}>
        {mode === 'code' ? (
          <label className="cbs-field">
            <span><Icon name="Hash" size="xs" /> {t('patients:code')}</span>
            <input
              type="text"
              value={code}
              dir="ltr"
              placeholder="e.g. BA-7"
              onChange={(e) => setCode(e.target.value)}
              autoFocus
            />
          </label>
        ) : (
          <div className="cbs-name-grid">
            {[1, 2, 3, 4, 5].map((i) => (
              <label key={i} className="cbs-field">
                <span>{t(`patients:name_section_${i}`)}</span>
                <input
                  type="text"
                  value={names[`name_${i}`]}
                  onChange={(e) => setNames((s) => ({ ...s, [`name_${i}`]: e.target.value }))}
                />
              </label>
            ))}
            <p className="cbs-name-hint">
              <Icon name="Info" size="xs" />
              {t('reservations:cross_branch_all_names_required')}
            </p>
          </div>
        )}

        <div className="cbs-actions">
          <Button type="button" variant="ghost" onClick={onCancel}>
            {t('common:cancel')}
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={search.isPending}
            startIcon={<Icon name="Search" size="sm" />}
          >
            {t('reservations:cross_branch_search')}
          </Button>
        </div>
      </form>

      {results != null && (
        <div className="cbs-results">
          <h4>
            <Icon name="Users" size="sm" />
            {t('reservations:cross_branch_results', { count: results.length })}
          </h4>
          {results.length === 0 ? (
            <div className="cbs-empty">
              <Icon name="SearchX" size="lg" />
              <p>{t('reservations:cross_branch_no_match')}</p>
              <p className="cbs-empty-hint">{t('reservations:cross_branch_no_match_hint')}</p>
            </div>
          ) : (
            <ul className="cbs-result-list">
              {results.map((p) => (
                <li key={p.id} className="cbs-result-card">
                  <div className="cbs-result-avatar" aria-hidden>
                    {(p.full_name || '?').trim().charAt(0).toUpperCase()}
                  </div>
                  <div className="cbs-result-body">
                    <div className="cbs-result-name">{p.full_name}</div>
                    <div className="cbs-result-meta">
                      <code className="patient-code">{p.code}</code>
                      <span className="cbs-result-guest">
                        <Icon name="MapPin" size="xs" />
                        {t('reservations:guest_home_branch', { branch: branchLabel(p.home_branch) })}
                      </span>
                      {p.primary_phone && (
                        <span dir="ltr" className="tabular-nums">
                          <Icon name="Phone" size="xs" /> {p.primary_phone}
                        </span>
                      )}
                      {p.date_of_birth && (
                        <span>
                          <Icon name="Cake" size="xs" /> {formatDate(p.date_of_birth, lang)}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    endIcon={<Icon name="ChevronRight" size="xs" className="icon-directional" />}
                    onClick={() => onPick(p)}
                  >
                    {t('reservations:cross_branch_select')}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
