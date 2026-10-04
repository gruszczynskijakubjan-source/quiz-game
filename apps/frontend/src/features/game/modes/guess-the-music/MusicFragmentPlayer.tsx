import { useEffect, useRef, useState } from "react";
import { PrimaryButton } from "../../../../shared/ui/PrimaryButton.js";
import { useTranslation } from "../../../../i18n/i18n-context.js";
import type { MusicPosition } from "./use-music-position.js";

const MS_PER_SECOND = 1000;
/** How far the audio may drift from where the server says it should be before it is moved back into place. */
const MAX_DRIFT_SECONDS = 0.6;

/**
 * Plays the fragment on this device, following the shared position: it
 * starts, stops and seeks whenever the server's playback state says so,
 * and corrects itself if it drifts. Browsers refuse to start sound on a
 * page nobody has touched yet, which is common on a phone that just
 * scanned the QR code — then a button asks for one tap to switch sound on.
 */
export function MusicFragmentPlayer({
  audioUrl,
  startSeconds,
  position,
}: {
  readonly audioUrl: string;
  readonly startSeconds: number;
  readonly position: MusicPosition;
}): JSX.Element | null {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const { t } = useTranslation();
  const targetSeconds = startSeconds + position.positionMs / MS_PER_SECOND;

  useEffect(() => {
    setLoadFailed(false);
  }, [audioUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio === null) {
      return;
    }

    if (Math.abs(audio.currentTime - targetSeconds) > MAX_DRIFT_SECONDS) {
      audio.currentTime = targetSeconds;
    }

    if (!position.isPlaying) {
      audio.pause();
      return;
    }

    if (audio.paused) {
      audio.play().then(
        () => setIsBlocked(false),
        () => setIsBlocked(true),
      );
    }
  }, [position.isPlaying, targetSeconds]);

  function handleEnableSound(): void {
    const audio = audioRef.current;
    if (audio === null) {
      return;
    }
    audio.currentTime = targetSeconds;
    audio.play().then(
      () => setIsBlocked(false),
      () => setIsBlocked(true),
    );
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="auto"
        onError={() => setLoadFailed(true)}
        style={{ display: "none" }}
      />
      {isBlocked && position.isPlaying && (
        <PrimaryButton onClick={handleEnableSound}>{t("music.enableSound")}</PrimaryButton>
      )}
      {loadFailed && (
        <p className="text-muted" style={{ margin: 0, fontSize: "0.85rem" }}>
          {t("music.loadFailed")}
        </p>
      )}
    </>
  );
}
