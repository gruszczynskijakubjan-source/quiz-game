import { createContext, useContext, type ReactNode } from "react";
import type { Socket } from "socket.io-client";

/**
 * Makes the connected realtime socket (docs/07-realtime-flow-and-resilience.md)
 * available to any Game Mode View without threading it through every prop —
 * null while no session is connected (e.g. previewing a mode outside a live
 * session), so consumers must handle the disconnected case explicitly.
 */
const RealtimeSocketContext = createContext<Socket | null>(null);

export function RealtimeSocketProvider({
  socket,
  children,
}: {
  readonly socket: Socket | null;
  readonly children: ReactNode;
}): JSX.Element {
  return <RealtimeSocketContext.Provider value={socket}>{children}</RealtimeSocketContext.Provider>;
}

export function useRealtimeSocket(): Socket | null {
  return useContext(RealtimeSocketContext);
}
