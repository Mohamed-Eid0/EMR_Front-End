import { format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

export const localeFor = (lang) => (lang === 'ar' ? ar : enUS);

export function formatDate(value, lang = 'ar', pattern = 'P') {
  if (!value) return '';
  try {
    return format(typeof value === 'string' ? new Date(value) : value, pattern, {
      locale: localeFor(lang),
    });
  } catch {
    return '';
  }
}

export function formatPatientCode(code) {
  if (!code) return '';
  return String(code);
}

export function formatAge(age, lang = 'ar') {
  if (!age) return '';
  if (typeof age === 'number') return String(age);
  if (age.years !== undefined) {
    return lang === 'ar'
      ? `${age.years} سنة${age.months ? ` و${age.months} شهر` : ''}`
      : `${age.years}y${age.months ? ` ${age.months}m` : ''}`;
  }
  return '';
}

export function joinNameSections(sections = []) {
  return sections.filter(Boolean).map((s) => String(s).trim()).filter(Boolean).join(' ');
}
