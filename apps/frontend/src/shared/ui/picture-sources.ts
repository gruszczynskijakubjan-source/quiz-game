/**
 * The app's own quiz pictures (public/pictures) come in two sizes: the
 * original, up to 3840 px, and a 1280-px copy beside it (<name>.1280.webp).
 * A picture is never shown wider than the fullscreen reveal (48rem), so a
 * phone has no use for a 4K original — decoding and blurring one is what
 * made picture rounds stutter. Offering both lets each browser fetch the
 * size its screen needs. Pictures from anywhere else have one size only.
 */
const OWN_PICTURE = /\/pictures\/.+\.webp$/;
const SMALL_WIDTH = 1280;
const FULL_WIDTH = 3840;

function smallVariant(imageUrl: string): string {
  return imageUrl.replace(/\.webp$/, `.${SMALL_WIDTH}.webp`);
}

export function isOwnPicture(imageUrl: string): boolean {
  return OWN_PICTURE.test(imageUrl);
}

/** src and srcSet for an <img> laid out at `displayWidth` (a CSS length). */
export function pictureSources(
  imageUrl: string,
  displayWidth: string,
): { src: string; srcSet?: string; sizes?: string } {
  if (!isOwnPicture(imageUrl)) {
    return { src: imageUrl };
  }
  return {
    src: smallVariant(imageUrl),
    srcSet: `${smallVariant(imageUrl)} ${SMALL_WIDTH}w, ${imageUrl} ${FULL_WIDTH}w`,
    sizes: displayWidth,
  };
}

/** The small copy, for thumbnails. */
export function thumbnailSource(imageUrl: string): string {
  return isOwnPicture(imageUrl) ? smallVariant(imageUrl) : imageUrl;
}
