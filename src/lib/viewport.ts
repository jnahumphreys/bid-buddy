/** iPadOS Safari reports itself as a Mac, so tell it apart by its touch screen. */
export const isIOS = (nav: Pick<Navigator, "userAgent" | "maxTouchPoints">) =>
  /iPhone|iPad|iPod/.test(nav.userAgent) || (/Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1);

/**
 * iOS WebKit zooms the page when a field with text under 16px gets focus (ours are 14px).
 * Capping the scale stops that. Only on iOS: Safari still allows pinch zoom with the cap,
 * whereas other browsers would lose it.
 */
export function preventInputZoom() {
  if (!isIOS(navigator)) return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (meta && !meta.content.includes("maximum-scale")) meta.content += ", maximum-scale=1";
}
