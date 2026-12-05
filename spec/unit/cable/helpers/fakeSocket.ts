import { Namespace, Socket } from 'socket.io'

// a fake socket.io socket for the adapter specs. socket.io declares `disconnected` as a
// getter and `nsp` as read-only; they are writable here so a spec can move a fake
// socket through its lifecycle the way socket.io would
export type FakeSocket = Socket & { disconnected: boolean; nsp: Namespace }

// a stand-in for a socket.io 4.8 socket that has finished connecting: socket.io
// only holds a socket in its namespace's pre-connect map while io.use middleware runs
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function fakeSocket(id: string, on: (...args: any[]) => void = vi.fn()): FakeSocket {
  return {
    id,
    on,
    disconnected: false,
    conn: { readyState: 'open' },
    nsp: { _preConnectSockets: new Map() },
  } as unknown as FakeSocket
}

// a stand-in for a socket.io 4.8 socket still running io.use middleware: not yet
// connected, its transport open, and held in the namespace's pre-connect map
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function preConnectSocket(id: string, on: (...args: any[]) => void = vi.fn()): FakeSocket {
  const socket = fakeSocket(id, on)
  socket.disconnected = true
  // a private socket.io 4.8+ field
  ;(socket.nsp as unknown as { _preConnectSockets: Map<string, Socket> })._preConnectSockets.set(id, socket)
  return socket
}
