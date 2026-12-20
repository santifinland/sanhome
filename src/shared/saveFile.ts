/**
 * Phones get the system share sheet (on iOS it offers «Guardar imagen» into Photos for images);
 * desktops, and files the share sheet refuses, get a normal download.
 */
export const saveFile = async (content: Blob, fileName: string, mime: string): Promise<void> => {
  const file = new File([content], fileName, { type: mime });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      // The user closing the share sheet is not a failure; anything else falls back to a download.
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(file);
  const link = Object.assign(document.createElement("a"), { href: url, download: fileName });
  link.click();
  URL.revokeObjectURL(url);
};
