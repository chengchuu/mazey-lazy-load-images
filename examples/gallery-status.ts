// Count the tiles React committed, including retries and batched view changes.
export function observeGalleryStatus(gallery: Element, output: Element): void {
  const observer = new MutationObserver(() => {
    const loaded = gallery.querySelectorAll('.mlli-tile[data-status="loaded"]');
    const failed = gallery.querySelectorAll('.mlli-tile[data-status="error"]');
    const status = `${loaded.length} loaded, ${failed.length} failed`;
    if (output.textContent !== status) output.textContent = status;
  });
  observer.observe(gallery, {
    childList: true,
    subtree: true,
    attributeFilter: ["data-status"],
  });
}
