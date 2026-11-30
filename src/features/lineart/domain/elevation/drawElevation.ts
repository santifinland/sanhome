import { cannyEdges } from "../cannyEdges";
import { CONTRAST } from "../constants";
import { intersect } from "../maskOps";
import { normalizeContrast } from "../normalizeContrast";
import { thickenLines } from "../thickenLines";
import { lengthScale } from "../traceLines";
import type { EdgeMask, GrayImage, LineSettings } from "../types";
import { axisLines } from "./axisLines";
import { axisRuns, mergeRuns } from "./axisRuns";
import { furnitureLayout } from "./furnitureLayout";
import { layoutSegments } from "./layoutSegments";
import { fitSlopeField, furnitureQuad, rectify } from "./perspective";
import { rasterizeSegments } from "./rasterizeSegments";
import type { Layout } from "./types";

export type Elevation = Readonly<{ lines: EdgeMask; layout: Layout }>;

type EdgeSettings = Pick<LineSettings, "blurSigma" | "sensitivity">;

const edgesOf = (image: GrayImage, settings: EdgeSettings): Readonly<{ normalized: GrayImage; edges: EdgeMask }> => {
  const normalized = normalizeContrast(image, CONTRAST.localSigmaPx * lengthScale(image.width, image.height), settings.blurSigma);
  return { normalized, edges: cannyEdges(normalized, settings.sensitivity) };
};

/**
 * The furniture drawn as a clean front elevation rather than traced from the photo:
 *  1. the slopes of its near-horizontal and near-vertical lines give the perspective, and the region is straightened
 *     into an upright rectangle;
 *  2. in it, edges along the axes become runs, merged into lines;
 *  3. those lines are read as rails, stiles and panels (furnitureLayout), and the layout is redrawn with straight lines.
 * Occlusions (a chair, a lamp), reflections and the things behind the glass drop out, because only lines that fit the
 * furniture's grid, or repeat across its cells, are drawn.
 */
export const drawElevation = (image: GrayImage, settings: Pick<LineSettings, "blurSigma" | "sensitivity" | "thickness">, region: EdgeMask): Elevation => {
  const photo = edgesOf(image, settings);
  const edges = intersect(photo.edges, region);
  const quad = furnitureQuad(region, fitSlopeField(axisLines(edges, "horizontal")), fitSlopeField(axisLines(edges, "vertical")));
  const upright = rectify(image, region, quad);
  const { normalized, edges: uprightEdges } = edgesOf(upright.image, settings);
  const scale = lengthScale(upright.image.width, upright.image.height);
  const runs = (axis: "horizontal" | "vertical") => mergeRuns(axisRuns(uprightEdges, normalized, upright.region, axis, scale), scale);
  const layout = furnitureLayout(runs("horizontal"), runs("vertical"), upright.region, scale);
  return { lines: thickenLines(rasterizeSegments(layoutSegments(layout), upright.image), settings.thickness), layout };
};
