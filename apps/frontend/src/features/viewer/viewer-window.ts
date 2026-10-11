import {
  AUTO_JOIN_NAME_QUERY_PARAM,
  JOIN_QUERY_PARAM,
  VIEWER_QUERY_PARAM,
} from "../../app/join-link.js";
import {
  clearSessionIdentity,
  loadSessionIdentity,
} from "../../shared/stores/session-persistence.js";

const VIEWER_WINDOW_NAME = "quiz-game-viewer";
const VIEWER_WINDOW_FEATURES = "popup,width=1280,height=720";
const VIEWER_SCREEN_STORAGE_KEY = "quiz-game.viewer-screen";

/**
 * The viewer screen: a second window the moderator drags onto the TV or
 * projector. It joins the session as an observer, so it shows everything
 * the room should see — the question, the Familiada board, the right
 * answer once a question closes — and has no buzzer of its own.
 *
 * It has to be opened while the click that asked for it is still fresh
 * (browsers block windows opened later), so the moderator's "create
 * session" click opens an empty one first and points it at the session
 * once it exists. A blocked window comes back as null.
 */
export function openBlankViewerWindow(): Window | null {
  return window.open("about:blank", VIEWER_WINDOW_NAME, VIEWER_WINDOW_FEATURES);
}

export function viewerUrl(sessionCode: string, viewerName: string): string {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set(JOIN_QUERY_PARAM, sessionCode);
  url.searchParams.set(AUTO_JOIN_NAME_QUERY_PARAM, viewerName);
  url.searchParams.set(VIEWER_QUERY_PARAM, "1");
  return url.toString();
}

export function sendViewerToSession(
  viewerWindow: Window | null,
  sessionCode: string,
  viewerName: string,
): void {
  if (viewerWindow !== null) {
    viewerWindow.location.href = viewerUrl(sessionCode, viewerName);
  }
}

/** Opens (or brings back) the viewer screen straight from a click — the top-bar button. */
export function openViewerWindow(sessionCode: string, viewerName: string): void {
  window.open(viewerUrl(sessionCode, viewerName), VIEWER_WINDOW_NAME, VIEWER_WINDOW_FEATURES);
}

/** Remembers, for this window only, that it is the viewer screen — so it keeps its clean look after a refresh. */
export function markAsViewerScreen(): void {
  try {
    window.sessionStorage.setItem(VIEWER_SCREEN_STORAGE_KEY, "1");
  } catch {
    // Storage can be unavailable; the screen then just shows the usual top bar.
  }
}

export function isViewerScreen(): boolean {
  try {
    return window.sessionStorage.getItem(VIEWER_SCREEN_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Run once as the page loads, before the socket connects. A window opened
 * with window.open starts with a copy of its opener's sessionStorage — so
 * the viewer screen arrived holding the moderator's identity (or that of
 * whatever session the moderator's tab had before), rejoined as them, and
 * never joined the session as an observer: it then sat in the wrong place
 * when the game started. Here a viewer link keeps only an identity that is
 * already its own: an observer in the session the link names.
 */
export function claimViewerWindow(): boolean {
  const params = new URLSearchParams(window.location.search);

  if (params.get(VIEWER_QUERY_PARAM) !== "1") {
    return isViewerScreen();
  }

  const stored = loadSessionIdentity();
  const linkCode = params.get(JOIN_QUERY_PARAM)?.toUpperCase();
  const ownObserverIdentity = stored?.role === "observer" && stored.sessionCode === linkCode;

  if (stored !== null && !ownObserverIdentity) {
    clearSessionIdentity();
  }
  markAsViewerScreen();
  return true;
}
