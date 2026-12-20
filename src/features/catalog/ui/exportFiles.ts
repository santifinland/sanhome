export const SVG_MIME = "image/svg+xml";
export const PNG_MIME = "image/png";
/** PNG export resolution: 1.5 px per drawing millimetre (the 2.4 m wall comes out about 4600 px wide). */
export const PNG_PX_PER_MM = 1.5;

/** File name for a composition: lowercase words joined by dashes, plus the extension. */
export const fileNameFor = (name: string, extension: string): string =>
  `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}.${extension}`;

/** Renders an SVG document onto a canvas widthPx wide and encodes it as PNG. */
export const svgToPng = async (svg: string, widthPx: number, heightPx: number): Promise<Blob> => {
  const url = URL.createObjectURL(new Blob([svg], { type: SVG_MIME }));
  try {
    const image = new Image(widthPx, heightPx);
    image.src = url;
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: widthPx, height: heightPx });
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas unavailable");
    ctx.drawImage(image, 0, 0, widthPx, heightPx);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG encoding failed"))), PNG_MIME));
  } finally {
    URL.revokeObjectURL(url);
  }
};
