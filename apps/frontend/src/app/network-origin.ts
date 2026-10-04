/**
 * Addresses as other devices on the network see them.
 *
 * The browser only knows the address the page was opened on. On the
 * machine running the game that is usually `localhost`, which is useless
 * in a QR code — on a phone, `localhost` is the phone. vite.config.ts
 * looks up the machine's address on the local network and passes it in,
 * and these helpers swap it in wherever `localhost` would leak out.
 */

const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

/** Where the backend listens; the same machine as the page, on its own port. */
const BACKEND_PORT = "3000";

function lanHost(): string | null {
  const host = import.meta.env["VITE_LAN_HOST"] as string | undefined;
  return host === undefined || host === "" ? null : host;
}

function isLoopback(hostname: string): boolean {
  return LOOPBACK_HOSTNAMES.has(hostname);
}

/** This page's origin as a phone on the same Wi-Fi would have to type it. */
export function shareableOrigin(): string {
  const { protocol, hostname, port, origin } = window.location;
  const host = lanHost();

  if (!isLoopback(hostname) || host === null) {
    return origin;
  }

  return `${protocol}//${host}${port === "" ? "" : `:${port}`}`;
}

/**
 * The backend on whichever machine served this page. A fixed
 * `localhost:3000` only ever worked on the host itself: a phone that
 * loaded the page from the LAN address would then try to reach a backend
 * on the phone.
 */
export function defaultBackendUrl(): string {
  const { protocol, hostname } = window.location;
  return `${protocol}//${hostname}:${BACKEND_PORT}`;
}
