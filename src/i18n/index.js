import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enValidation from './locales/en/validation.json';
import enEnums from './locales/en/enums.json';
import enPatients from './locales/en/patients.json';
import enReservations from './locales/en/reservations.json';
import enAppointments from './locales/en/appointments.json';
import enUsers from './locales/en/users.json';
import enClinical from './locales/en/clinical.json';
import enTreatment from './locales/en/treatment.json';
import enManagement from './locales/en/management.json';
import enDashboard from './locales/en/dashboard.json';
import enDataentry from './locales/en/dataentry.json';

import arCommon from './locales/ar/common.json';
import arAuth from './locales/ar/auth.json';
import arValidation from './locales/ar/validation.json';
import arEnums from './locales/ar/enums.json';
import arPatients from './locales/ar/patients.json';
import arReservations from './locales/ar/reservations.json';
import arAppointments from './locales/ar/appointments.json';
import arUsers from './locales/ar/users.json';
import arClinical from './locales/ar/clinical.json';
import arTreatment from './locales/ar/treatment.json';
import arManagement from './locales/ar/management.json';
import arDashboard from './locales/ar/dashboard.json';
import arDataentry from './locales/ar/dataentry.json';

const resources = {
  en: {
    common: enCommon,
    auth: enAuth,
    validation: enValidation,
    enums: enEnums,
    patients: enPatients,
    reservations: enReservations,
    appointments: enAppointments,
    users: enUsers,
    clinical: enClinical,
    treatment: enTreatment,
    management: enManagement,
    dashboard: enDashboard,
    dataentry: enDataentry,
  },
  ar: {
    common: arCommon,
    auth: arAuth,
    validation: arValidation,
    enums: arEnums,
    patients: arPatients,
    reservations: arReservations,
    appointments: arAppointments,
    users: arUsers,
    clinical: arClinical,
    treatment: arTreatment,
    management: arManagement,
    dashboard: arDashboard,
    dataentry: arDataentry,
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    lng: import.meta.env.VITE_DEFAULT_LANG || 'ar',
    supportedLngs: ['ar', 'en'],
    defaultNS: 'common',
    ns: [
      'common',
      'auth',
      'validation',
      'enums',
      'patients',
      'reservations',
      'appointments',
      'users',
      'clinical',
      'treatment',
      'management',
      'dashboard',
      'dataentry',
    ],
    interpolation: { escapeValue: false },
    detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'] },
  });

const RTL_LANGS = new Set(['ar']);

export const applyDocumentDirection = (lng) => {
  const dir = RTL_LANGS.has(lng) ? 'rtl' : 'ltr';
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', lng);
  }
};

applyDocumentDirection(i18n.language);
i18n.on('languageChanged', applyDocumentDirection);

export default i18n;
