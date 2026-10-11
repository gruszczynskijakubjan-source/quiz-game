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

/** Test Mode's player windows carry the name to join under, so they join without anyone typing. */
export const AUTO_JOIN_NAME_QUERY_PARAM = "as";

/** Reads and strips the auto-join name, the same way consumeJoinCodeFromUrl treats the code. */
export function consumeAutoJoinNameFromUrl(): string | null {
  const name = new URLSearchParams(window.location.search).get(AUTO_JOIN_NAME_QUERY_PARAM);

  if (name === null) {
    return null;
  }

  const url = new URL(window.location.href);
  url.searchParams.delete(AUTO_JOIN_NAME_QUERY_PARAM);
  window.history.replaceState(null, "", url.toString());

  return name;
}

/** Set on the viewer screen's link (see features/viewer/viewer-window.ts): join as an observer. */
export const VIEWER_QUERY_PARAM = "viewer";

export function consumeViewerFlagFromUrl(): boolean {
  const isViewer = new URLSearchParams(window.location.search).get(VIEWER_QUERY_PARAM) === "1";

  if (isViewer) {
    const url = new URL(window.location.href);
    url.searchParams.delete(VIEWER_QUERY_PARAM);
    window.history.replaceState(null, "", url.toString());
  }

  return isViewer;
}
