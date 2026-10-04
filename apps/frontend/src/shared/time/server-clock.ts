/**
 * The game server's clock, as seen from this device.
 *
 * Countdowns and the picture reveal are timed against server timestamps,
 * but a phone's clock can easily be several seconds out from the
 * computer running the game. Counting against the local clock made two
 * people look at the same question and see a different amount of the
 * picture, or a different number of seconds left. Every timed event now
 * carries the server's own "now", and this keeps the difference, so
 * serverNow() reads the same on every device.
 *
 * Network delay makes the estimate a little late, by the time a message
 * takes to arrive — tens of milliseconds on a LAN, far below anything a
 * player could see.
 */
let offsetMs = 0;

export function syncServerClock(serverNowEpochMs: number | undefined): void {
  if (serverNowEpochMs !== undefined) {
    offsetMs = serverNowEpochMs - Date.now();
  }
}

export function serverNow(): number {
  return Date.now() + offsetMs;
}
