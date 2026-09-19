export const JOIN_QUERY_PARAM = "join";

/**
 * The pure half of the URL work — split out so it's testable without a real
 * `window` (URLSearchParams alone needs no DOM), leaving consumeJoinCodeFromUrl
 * below as a thin, untested wrapper over the browser APIs it needs.
 */
export function extractJoinCode(search: string): string | null {
  return new URLSearchParams(search).get(JOIN_QUERY_PARAM);
}

/**
 * Reads the session code a JoinQrCode-generated link embeds
 * (shared/ui/JoinQrCode.tsx) and strips it from the URL immediately, so a
 * page refresh or a shared link afterward doesn't keep re-triggering the
 * auto-fill — CreateOrJoinPanel.tsx calls this once, on mount.
 */
export function consumeJoinCodeFromUrl(): string | null {
  const code = extractJoinCode(window.location.search);

  if (code === null) {
    return null;
  }

  const url = new URL(window.location.href);
  url.searchParams.delete(JOIN_QUERY_PARAM);
  window.history.replaceState(null, "", url.toString());

  return code;
}
