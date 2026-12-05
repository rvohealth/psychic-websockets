import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    dir: './spec/unit',
    globals: true,
    setupFiles: ['luxon-jest-matchers', './spec/unit/setup/hooks.ts'],
    fileParallelism: false,
    maxConcurrency: 1,
    maxWorkers: 1,
    // Every spec file runs in one shared process, so a file must not leave module, global or env state
    // behind for the next (eslint.config.js forbids vi.mock, vi.doMock and vi.resetModules in spec files).
    // A spec that needs one of those belongs in a separate Vitest project with isolate: true, exempted from
    // that rule.
    isolate: false,
    // Files run in a new order every time, to surface a file that depends on what an earlier one did.
    // Repeat an order with --sequence.seed=<the seed printed at the start of the run>.
    sequence: { shuffle: { files: true } },
    mockReset: true,
    watch: false,

    globalSetup: './spec/unit/setup/globalSetup.ts',
  },
})
