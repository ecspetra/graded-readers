import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Компоненты перенесены из старого проекта и грузят данные / сбрасывают состояние
      // через setState в useEffect. Пока это предупреждение, а не ошибка: переписывать их
      // стоит по мере подключения к бэкенду (например, на react-query).
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
])
