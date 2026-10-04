import { useId, useRef, useState, type DragEvent } from "react";

/** How strongly the accent tints the zone in each state, in percent. */
const TINT_DRAGGING = 16;
const TINT_ACTIVE = 8;
const TINT_FILLED = 5;
const TINT_ICON = 14;

/**
 * A file picker you can drop a file onto as well as click. The browser's
 * own file input is a grey button and a "no file chosen" label that
 * cannot be themed and cannot be dropped on; this is a dashed panel that
 * lights up while a file is dragged over it and names the file once one
 * is in.
 *
 * The real input stays in the page, hidden, so clicking and the keyboard
 * still open the system's file dialog exactly as before.
 */
export function FileDropZone({
  accept,
  title,
  hint,
  fileName,
  onFile,
}: {
  /** Passed to the input, and used to turn away a dropped file of the wrong kind. */
  readonly accept: string;
  readonly title: string;
  readonly hint: string;
  /** Shown in place of the hint once a file has been picked. */
  readonly fileName: string | null;
  readonly onFile: (file: File) => void;
}): JSX.Element {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  function acceptsFile(file: File): boolean {
    return accept
      .split(",")
      .map((pattern) => pattern.trim().toLowerCase())
      .some((pattern) =>
        pattern.startsWith(".")
          ? file.name.toLowerCase().endsWith(pattern)
          : file.type.toLowerCase() === pattern,
      );
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];

    if (file !== undefined && acceptsFile(file)) {
      onFile(file);
    }
  }

  const isFilled = fileName !== null;
  const isActive = isDragging || isHovered || isFocused;
  const look = zoneLook({ isDragging, isActive, isFilled });

  return (
    <label
      htmlFor={inputId}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        // Leaving for one of the zone's own children is not leaving the zone.
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsDragging(false);
        }
      }}
      onDrop={handleDrop}
      style={{
        position: "relative",
        display: "grid",
        justifyItems: "center",
        gap: "0.35rem",
        padding: "1.25rem 1rem",
        borderRadius: "14px",
        border: `1.5px dashed ${look.border}`,
        background: look.background,
        boxShadow: isFocused
          ? "0 0 0 3px color-mix(in srgb, var(--theme-accent) 25%, transparent)"
          : "none",
        transform: isDragging ? "scale(1.015)" : "scale(1)",
        textAlign: "center",
        cursor: "pointer",
        transition:
          "background 160ms ease, border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: "grid",
          placeItems: "center",
          width: "2.6rem",
          height: "2.6rem",
          borderRadius: "50%",
          color: look.icon,
          background: look.iconBackground,
          transform: isDragging ? "translateY(-3px)" : "translateY(0)",
          transition: "color 160ms ease, background 160ms ease, transform 160ms ease",
        }}
      >
        {isFilled ? <FileIcon /> : <UploadIcon />}
      </span>
      <span style={{ fontSize: "0.88rem", fontWeight: 600 }}>{isFilled ? fileName : title}</span>
      <span style={{ fontSize: "0.75rem", color: "var(--theme-ink-muted)" }}>{hint}</span>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        onChange={(event) => {
          const file = event.target.files?.[0];

          if (file !== undefined) {
            onFile(file);
          }

          // Clearing lets the same file be picked again after a fix.
          event.target.value = "";
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          opacity: 0,
          pointerEvents: "none",
        }}
      />
    </label>
  );
}

/** Line icons drawn in the current text colour, so they follow the zone's state. */
function UploadIcon(): JSX.Element {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 15V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

function FileIcon(): JSX.Element {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="m9 14 2 2 4-4" />
    </svg>
  );
}

interface ZoneLook {
  readonly border: string;
  readonly background: string;
  readonly icon: string;
  readonly iconBackground: string;
}

/**
 * The zone's colours for its current state, strongest first: a file being
 * dragged over it, then hover or keyboard focus, then holding a file,
 * then resting.
 */
function zoneLook({
  isDragging,
  isActive,
  isFilled,
}: {
  readonly isDragging: boolean;
  readonly isActive: boolean;
  readonly isFilled: boolean;
}): ZoneLook {
  const accentTint = (percent: number): string =>
    `color-mix(in srgb, var(--theme-accent) ${percent}%, transparent)`;

  if (!isActive && !isFilled) {
    return {
      border: "color-mix(in srgb, var(--theme-ink-muted) 70%, transparent)",
      background: "transparent",
      icon: "var(--theme-ink-muted)",
      iconBackground: "color-mix(in srgb, var(--theme-ink) 6%, transparent)",
    };
  }

  let backgroundPercent = TINT_FILLED;

  if (isDragging) {
    backgroundPercent = TINT_DRAGGING;
  } else if (isActive) {
    backgroundPercent = TINT_ACTIVE;
  }

  return {
    border: "var(--theme-accent)",
    background: accentTint(backgroundPercent),
    icon: "var(--theme-accent)",
    iconBackground: accentTint(TINT_ICON),
  };
}
