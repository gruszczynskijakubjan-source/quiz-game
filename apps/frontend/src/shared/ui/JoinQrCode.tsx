import { useEffect, useState } from "react";
import { toString as renderQrCodeSvg } from "qrcode";
import { JOIN_QUERY_PARAM } from "../../app/join-link.js";
import { shareableOrigin } from "../../app/network-origin.js";

const QR_CODE_PIXEL_SIZE = 176;
const QR_CODE_MARGIN_MODULES = 1;

/**
 * A scannable link to this session's lobby, generated entirely client-side
 * (the `qrcode` package draws straight to an SVG string, no network call)
 * so it keeps working on a LAN with no internet access — this project's own
 * "LAN + hosted" positioning (docs/00-assumptions.md) rules out an external
 * QR-image API. Encodes this machine's address on the local network
 * (network-origin.ts — never `localhost`, which on a phone is the phone) plus
 * `?${JOIN_QUERY_PARAM}=<code>` (join-link.ts), which App.tsx reads on load
 * to drop a scanning phone straight into the "join" form with the code
 * already filled in.
 */
export function JoinQrCode({ sessionCode }: { readonly sessionCode: string }): JSX.Element | null {
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);

  useEffect(() => {
    const joinUrl = `${shareableOrigin()}${window.location.pathname}?${JOIN_QUERY_PARAM}=${sessionCode}`;

    let cancelled = false;

    void renderQrCodeSvg(joinUrl, {
      type: "svg",
      margin: QR_CODE_MARGIN_MODULES,
      color: { dark: "#000000ff", light: "#ffffffff" },
    }).then((svg) => {
      if (!cancelled) {
        setSvgMarkup(svg);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [sessionCode]);

  if (svgMarkup === null) {
    return null;
  }

  return (
    <div
      style={{
        width: QR_CODE_PIXEL_SIZE,
        height: QR_CODE_PIXEL_SIZE,
        padding: "0.5rem",
        background: "#ffffff",
        borderRadius: "8px",
        justifySelf: "center",
      }}
      // The QR module's own SVG output — plain black/white geometry with no
      // user-controlled content inside it (the join URL only ever embeds
      // this session's own server-issued code), not raw external HTML.
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}
