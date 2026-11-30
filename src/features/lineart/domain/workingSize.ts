import { MIN_WORKING_SIDE_PX } from "./constants";
import type { Size } from "./types";

/** Scales the photo down (never up) so its longest side fits maxSidePx. */
export const workingSize = (photo: Size, maxSidePx: number): Size => {
  const scale = Math.min(1, maxSidePx / Math.max(photo.width, photo.height));
  return {
    width: Math.max(MIN_WORKING_SIDE_PX, Math.round(photo.width * scale)),
    height: Math.max(MIN_WORKING_SIDE_PX, Math.round(photo.height * scale)),
  };
};
