import { Dream, DreamApp } from '@rvoh/dream'
import { provideDreamViteMatchers, truncate } from '@rvoh/dream-spec-helpers'
import { PsychicServer } from '@rvoh/psychic'
import { providePuppeteerViteMatchers, resetBrowserState } from '@rvoh/psychic-spec-helpers'
import { Page } from 'puppeteer'
import { Cable } from '../../../src/index.js'
import initializePsychicApp from '../../../test-app/src/cli/helpers/initializePsychicApp.js'
import getPage from '../helpers/getPage.js'
import AppEnv from '../../../test-app/src/conf/AppEnv.js'

provideDreamViteMatchers(Dream)
providePuppeteerViteMatchers()

// vi.setTimeout(
//   (process.env.JEST_FEATURE_TIMEOUT_SECONDS && parseInt(process.env.JEST_FEATURE_TIMEOUT_SECONDS) * 1000) ||
//     125000,
// )

// define global context variable, setting it equal to describe
// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any
;(global as any).context = describe

// this is done so that the `@jest-mock/express` library can continue
// to function. Since jest and vi have near parity, this seems to work,
// though it is very hacky, and we should eventually back out of it.
// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any
;(global as any).jest = vi

// The app and its api and websocket servers start once per process and run until it exits. With
// isolate: false every spec file runs in this one process, so servers started and stopped per file would
// run the shutdown hooks and close the database connections for each file, and every PsychicServer start
// adds SIGINT/SIGTERM listeners to the process. This setup file is evaluated again for each spec file, so
// the boot is kept on globalThis, not in a variable here.
const SPEC_SERVERS_KEY = Symbol.for('psychic-websockets:featureSpecServers')

function startAppAndServersOnce(): Promise<void> {
  const store = globalThis as unknown as Record<symbol, Promise<void> | undefined>
  return (store[SPEC_SERVERS_KEY] ??= (async () => {
    try {
      await initializePsychicApp()
    } catch (err) {
      console.error(err)
      throw err
    }

    await new PsychicServer().start(parseInt(process.env.DEV_SERVER_PORT || '7778'))

    // Dream gives each live vitest worker its own database from a pool, and a worker can
    // overlap the previous file's still-exiting worker, so which database it claims varies.
    // The websocket server must read the rows this worker creates, so it runs here, sharing
    // this worker's claim, rather than as a separate process started by globalSetup.
    await new Cable().start(AppEnv.integer('WS_PORT', { optional: true }) || 8889)
  })())
}

// this file's page: a fresh browser context in the process's shared browser
let filePage: Page | undefined

beforeAll(async () => {
  await startAppAndServersOnce()

  filePage = await getPage()
  ;(globalThis as { page?: Page }).page = filePage
})

beforeEach(async () => {
  await truncate(DreamApp)
})

// Each file starts in a fresh browser context, but the specs within a file share its page. Clear the
// page's cookies and localStorage/sessionStorage after every spec, so no spec inherits the previous
// one's session. On Firefox it first waits up to 2 seconds for requests still in flight; it ends by
// navigating to about:blank. Details: resetBrowserState's TSDoc in @rvoh/psychic-spec-helpers.
afterEach(async () => {
  await resetBrowserState()
})

afterAll(async () => {
  await filePage?.browserContext().close()
})

// After every spec example, undo vi.stubGlobal, vi.stubEnv and fake timers, which no config option fully
// undoes: unstubGlobals and unstubEnvs clear stubs only before the next example, so with isolate: false
// the next spec file's imports and beforeAll would still see the last example's, and nothing turns fake
// timers off. Stub, and turn on fake timers, in beforeEach or the example itself, not in beforeAll.
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.useRealTimers()
})
