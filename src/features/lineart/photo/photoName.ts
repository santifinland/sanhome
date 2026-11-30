const EXTENSION = /\.[^.]+$/;
const HEIC = /hei[cf]/i;

/** File name without its extension, or the fallback when nothing is left. */
export const photoName = (fileName: string, fallback: string): string => fileName.replace(EXTENSION, "") || fallback;

/** HEIC/HEIF photos (iPhone default) only decode in Safari; other browsers need a JPEG. */
export const looksLikeHeic = (file: Pick<File, "name" | "type">): boolean => HEIC.test(file.type) || HEIC.test(file.name);

const DRAWING_SUFFIX = "-lineas.png";

export const drawingFileName = (name: string): string => `${name}${DRAWING_SUFFIX}`;
