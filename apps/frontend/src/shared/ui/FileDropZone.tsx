import { useId, useRef, useState, type DragEvent } from "react";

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

  return (
    <label
      htmlFor={inputId}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      style={{
        position: "relative",
        display: "grid",
        justifyItems: "center",
        gap: "0.3rem",
        padding: "1.1rem 1rem",
        borderRadius: "12px",
        border: `1.5px dashed ${
          isDragging || isFilled ? "var(--theme-accent)" : "var(--theme-ink-muted)"
        }`,
        background: isDragging
          ? "color-mix(in srgb, var(--theme-accent) 14%, transparent)"
          : isFilled
            ? "color-mix(in srgb, var(--theme-accent) 6%, transparent)"
            : "transparent",
        textAlign: "center",
        cursor: "pointer",
        transition: "background 150ms ease, border-color 150ms ease",
      }}
    >
      <span aria-hidden="true" style={{ fontSize: "1.5rem", lineHeight: 1 }}>
        {isFilled ? "📄" : "⬆️"}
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
