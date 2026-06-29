import { useEffect, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import { useAuth } from '../../auth/useAuth';
import { patientsApi } from '../../../api/patients.api';
import './DuplicatePatientCheck.css';

/* Probes the existence endpoint while the 5-section name is being entered.
   Shows a banner with the matches + a "Go to patient" button (which navigates
   to the existing patient's page so the receptionist can add a reservation)
   and a "It's a new patient" override that hides the banner so the user can
   finish the registration. */
export default function DuplicatePatientCheck() {
  const { t } = useTranslation(['patients', 'common']);
  const navigate = useNavigate();
  const { isDoctor, isAdmin } = useAuth();
  const { watch } = useFormContext();

  const [matches, setMatches] = useState(null);
  const [loading, setLoading] = useState(false);
  const [override, setOverride] = useState(false);

  const n1 = watch('name_1');
  const n2 = watch('name_2');
  const n3 = watch('name_3');

  // Probe only when at least the first 3 name parts have a value — keeps
  // calls cheap and avoids matching every single keystroke.
  useEffect(() => {
    setOverride(false);
    const parts = [n1, n2, n3].map((s) => (s || '').trim());
    if (parts.some((p) => p.length < 2)) {
      setMatches(null);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    const handle = setTimeout(async () => {
      try {
        const res = await patientsApi.checkExistence({
          name_1: parts[0],
          name_2: parts[1],
          name_3: parts[2],
        });
        if (!cancelled) setMatches(res?.matches || []);
      } catch {
        if (!cancelled) setMatches(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [n1, n2, n3]);

  if (!n1 || !n2 || !n3) return null;
  if (loading) {
    return (
      <div className="dup-check dup-check-loading">
        <Icon name="Loader" size="sm" className="dup-check-spin" />
        <span>{t('patients:duplicate_check_searching')}</span>
      </div>
    );
  }
  if (!matches) return null;
  if (matches.length === 0) {
    return (
      <div className="dup-check dup-check-clear">
        <Icon name="CheckCircle2" size="sm" />
        <span>{t('patients:duplicate_check_cleared')}</span>
      </div>
    );
  }
  if (override) return null;

  const patientPath = (id) =>
    isDoctor || isAdmin ? `/doctor/patients/${id}` : `/reception/patients/${id}`;

  return (
    <div className="dup-check dup-check-found" role="alert">
      <div className="dup-check-head">
        <Icon name="AlertTriangle" size="sm" />
        <span className="dup-check-title">{t('patients:duplicate_check_found')}</span>
      </div>
      <ul className="dup-check-list">
        {matches.map((m) => (
          <li key={m.id} className="dup-check-row">
            <div className="dup-check-row-body">
              <strong>{m.full_name}</strong>
              <span className="dup-check-row-meta">
                <code className="patient-code">{m.code}</code>
                {m.primary_phone && (
                  <span dir="ltr" className="tabular-nums">{m.primary_phone}</span>
                )}
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="primary"
              startIcon={<Icon name="ExternalLink" size="xs" />}
              onClick={() => navigate(patientPath(m.id))}
            >
              {t('patients:duplicate_check_open')}
            </Button>
          </li>
        ))}
      </ul>
      <div className="dup-check-actions">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          startIcon={<Icon name="UserPlus" size="xs" />}
          onClick={() => setOverride(true)}
        >
          {t('patients:duplicate_check_continue')}
        </Button>
      </div>
    </div>
  );
}
