import type { MockInstance } from 'vitest'
import Cable from '../../../src/cable/index.js'

describe('cable#start', () => {
  let cable: Cable
  let onSpy: MockInstance<NonNullable<Cable['io']>['on']>
  let listenSpy: MockInstance<Cable['listen']>
  let connectSpy: MockInstance<Cable['connect']>
  beforeEach(() => {
    cable = new Cable()
    cable.connect()

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-explicit-any
    onSpy = vi.spyOn(cable.io!, 'on').mockReturnValue(null as any)
    listenSpy = vi.spyOn(cable, 'listen').mockImplementation(async () => {})
    connectSpy = vi.spyOn(cable, 'connect')
  })

  it('calls cable#connect to establish io and http server if they arent already established', async () => {
    await cable.start(8888)
    expect(connectSpy).toHaveBeenCalled()
  })

  it('calls cable#listen to start http server and sidechain io server to it', async () => {
    await cable.start(8888)
    expect(listenSpy).toHaveBeenCalledWith({ port: 8888 })
  })

  it('attaches a socket io instance to the cable instance', async () => {
    await cable.start(8888)
    expect(onSpy).toHaveBeenCalled()
  })
})
