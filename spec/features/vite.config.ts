import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    dir: './spec/features',
    globals: true,
    setupFiles: ['luxon-jest-matchers', './spec/features/setup/hooks.ts'],
    fileParallelism: false,
    maxConcurrency: 1,
    maxWorkers: 1,
    // Every spec file runs in one shared process: the app, its api and websocket servers and Firefox
    // start once a run (spec/features/setup/hooks.ts), and each file gets a page in a fresh browser
    // context (spec/features/helpers/getPage.ts).
    isolate: false,
    // Repeat an order with --sequence.seed=<the seed printed at the start of the run>.
    sequence: { shuffle: { files: true } },
    mockReset: true,
    watch: false,
    printConsoleTrace: true,
    testTimeout: 20000,
    hookTimeout: 20000,

    globalSetup: './spec/features/setup/globalSetup.ts',
  },
})
