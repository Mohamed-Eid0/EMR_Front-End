import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    'dist',
    'backend/**',
    'node_modules/**',
    'src/pages/Doctor/**',
    'src/pages/Receptionist/**',
    'src/data/**',
    'src/components/AppointmentModal.jsx',
    'src/components/PatientSearch.jsx',
    'src/components/PatientForm.jsx',
    'src/components/Sidebar.jsx',
    'src/components/Sidebar.css',
    'src/components/Header.jsx',
    'src/components/Header.css',
  ]),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
])
