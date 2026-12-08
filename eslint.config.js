// @ts-check

import eslint from '@eslint/js'
import typescriptEslint from 'typescript-eslint'
import typescriptParser from '@typescript-eslint/parser'
import vitest from '@vitest/eslint-plugin'

// The spec suites run every file in one process (isolate: false in spec/*/vite.config.ts), where these
// calls change modules for every file that runs after them. A spec that needs one belongs in a separate
// Vitest project with isolate: true, whose files are then left out of this rule.
const SHARED_PROCESS_MESSAGE =
  'spec files share one process (isolate: false), so this leaks into the files that run after it; spy on the export with vi.spyOn instead, or move the spec to a Vitest project with isolate: true and exempt it in eslint.config.js'

const config = typescriptEslint.config(
  eslint.configs.recommended,
  typescriptEslint.configs.recommendedTypeChecked,

  {
    ignores: ['docs/**/*', 'spec/tmp/**/*', 'test-app/src/types/*', '.npmrc'],
  },

  {
    files: ['**/*.ts'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: { project: './tsconfig.json' },
    },
  },

  {
    files: ['spec/**/*.ts'],
    plugins: { vitest },
    rules: {
      'vitest/no-restricted-vi-methods': [
        'error',
        {
          mock: SHARED_PROCESS_MESSAGE,
          doMock: SHARED_PROCESS_MESSAGE,
          resetModules: SHARED_PROCESS_MESSAGE,
        },
      ],
    },
  },
)

export default config
