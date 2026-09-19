import { useState } from "react";
import { useAudioPlayer } from "../audio/audio-context.js";
import { saveMutePreference } from "../audio/mute-preference.js";
import { useTranslation } from "../../i18n/i18n-context.js";

/**
 * Lets anyone silence every sound QuizGame plays — the synthesized
 * button/buzz/answer tones and background drone (audio-player.ts) as well
 * as any real audio a theme uploaded — without leaving the page. Mirrors
 * AudioPlayer's own isMuted()/setMuted() rather than adding mute state to
 * the Game Session Store, since muting is a per-browser preference, not
 * something that needs to sync across clients.
 */
export function MuteToggle(): JSX.Element {
  const audioPlayer = useAudioPlayer();
  const { t } = useTranslation();
  const [isMuted, setIsMuted] = useState(() => audioPlayer.isMuted());

  function handleToggle(): void {
    const nextMuted = !isMuted;
    audioPlayer.setMuted(nextMuted);
    saveMutePreference(nextMuted);
    setIsMuted(nextMuted);
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isMuted}
      className="text-mono"
      style={{
        background: "none",
        border: "1px solid var(--theme-ink-muted)",
        borderRadius: "999px",
        color: "var(--theme-ink)",
        padding: "0.2rem 0.6rem",
        fontSize: "0.85rem",
        cursor: "pointer",
      }}
    >
      {t(isMuted ? "audio.unmute" : "audio.mute")}
    </button>
  );
}
