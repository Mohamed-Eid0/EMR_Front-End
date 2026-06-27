import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { I18nextProvider, useTranslation } from 'react-i18next';
import i18n, { applyDocumentDirection } from '../i18n';
import { queryClient } from './queryClient';
import { AuthProvider } from '../features/auth/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { useUiStore } from '../stores/uiStore';

function I18nBootstrap({ children }) {
  const { i18n: hookI18n } = useTranslation();
  const language = useUiStore((s) => s.language);

  useEffect(() => {
    if (language && hookI18n.language !== language) {
      hookI18n.changeLanguage(language);
    }
    applyDocumentDirection(language || hookI18n.language);
  }, [language, hookI18n]);

  return children;
}

export default function AppProviders({ children }) {
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <I18nBootstrap>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </I18nBootstrap>
        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
      </QueryClientProvider>
    </I18nextProvider>
  );
}
