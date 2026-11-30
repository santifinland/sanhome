// Decoding, segmentation and tracing run here so the page stays responsive on phones: a 12 Mpx photo takes
// seconds of CPU, and the segmentation model even more.
import { CROP_MARGIN, INK, PNG_MIME } from "../domain/constants";
import { drawElevation } from "../domain/elevation/drawElevation";
import type { PixelRect } from "../domain/elevation/types";
import { furnitureRegion, wholePhoto } from "../domain/maskOps";
import { paintMask } from "../domain/paintMask";
import { toGray } from "../domain/toGray";
import { traceLines } from "../domain/traceLines";
import type { EdgeMask, FurnitureSelection, GrayImage, LineSettings, PhotoRect, Size } from "../domain/types";
import { workingSize } from "../domain/workingSize";
import type { ProgressStage, WorkerRequest, WorkerResponse } from "./protocol";
import { createSegmenter } from "./segmenter";

declare const self: DedicatedWorkerGlobalScope;

const PAPER_FILL = `rgb(${INK.paper.r} ${INK.paper.g} ${INK.paper.b})`;
/** Overlay shown over the photo while selecting: blueprint blue at OVERLAY_ALPHA (0..255) where the furniture is. */
const OVERLAY_ALPHA = 110;

/** The last photo received: decoded, or remembered as undecodable so later traces report that instead of drawing an older photo. */
type PhotoState = Readonly<{ kind: "none" }> | Readonly<{ kind: "undecodable" }> | Readonly<{ kind: "ready"; bitmap: ImageBitmap }>;
/** The furniture to draw, if any: its mask at segmentation size and the frame the drawing is cropped to. */
type Furniture = Readonly<{ mask: EdgeMask; frame: PhotoRect }>;

let photo: PhotoState = { kind: "none" };
let furniture: Furniture | undefined;
/** Highest jobId received, overall and per state-changing kind: superseded work is skipped, only the newest result matters. */
let latestJob = 0;
let latestLoad = 0;
let latestSelect = 0;
/** Requests run one after another, so a trace never races the decode or segmentation it depends on. */
let queue: Promise<void> = Promise.resolve();

const reply = (message: WorkerResponse): void => self.postMessage(message);
let currentJob = 0;
const segmenter = createSegmenter((stage: ProgressStage) => reply({ kind: "progress", jobId: currentJob, stage }));

const decode = async (blob: Blob): Promise<ImageBitmap | undefined> => {
  try {
    return await createImageBitmap(blob, { imageOrientation: "from-image" });
  } catch {
    return undefined;
  }
};

const context2d = (size: Size): OffscreenCanvasRenderingContext2D => {
  const ctx = new OffscreenCanvas(size.width, size.height).getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  return ctx;
};

type Crop = Readonly<{ x: number; y: number; width: number; height: number }>;

/** A rectangle plus CROP_MARGIN of its size on each side, in pixels, clamped to the image. */
const cropAround = (rect: PixelRect, size: Size): Crop => {
  const mx = (rect.right - rect.left) * CROP_MARGIN;
  const my = (rect.bottom - rect.top) * CROP_MARGIN;
  const x0 = Math.max(0, Math.floor(rect.left - mx));
  const y0 = Math.max(0, Math.floor(rect.top - my));
  const x1 = Math.min(size.width, Math.ceil(rect.right + mx));
  const y1 = Math.min(size.height, Math.ceil(rect.bottom + my));
  return { x: x0, y: y0, width: Math.max(1, x1 - x0), height: Math.max(1, y1 - y0) };
};

/** The user's frame (fractions of the photo) in pixels of an image of the given size. */
const framePixels = (frame: PhotoRect, size: Size): PixelRect => ({
  left: frame.left * size.width,
  top: frame.top * size.height,
  right: frame.right * size.width,
  bottom: frame.bottom * size.height,
});

type Lines = Readonly<{ lines: EdgeMask; crop: Crop }>;

/** Plan: the straightened elevation, cropped to the furniture's box. Trace: the photo's edges, cropped to the user's frame. */
const drawLines = (gray: GrayImage, settings: LineSettings, chosen: Furniture | undefined): Lines => {
  const region = chosen ? furnitureRegion(chosen.mask, gray) : wholePhoto(gray);
  if (settings.mode === "plan") {
    const { lines, layout } = drawElevation(gray, settings, region);
    return { lines, crop: cropAround(layout.box, lines) };
  }
  const lines = traceLines(gray, settings, region);
  return { lines, crop: chosen ? cropAround(framePixels(chosen.frame, gray), gray) : { x: 0, y: 0, width: gray.width, height: gray.height } };
};

type Rendered = Readonly<{ png: Blob; size: Size }>;

const render = async (source: ImageBitmap, settings: LineSettings, chosen: Furniture | undefined): Promise<Rendered> => {
  const size = workingSize(source, settings.workingSizePx);
  const ctx = context2d(size);
  ctx.fillStyle = PAPER_FILL;
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, size.width, size.height);
  const { lines, crop } = drawLines(toGray(ctx.getImageData(0, 0, size.width, size.height).data, size.width, size.height), settings, chosen);
  const out = context2d(crop);
  // putImageData with a negative offset copies just the cropped window.
  out.putImageData(new ImageData(paintMask(lines, settings), lines.width, lines.height), -crop.x, -crop.y);
  return { png: await out.canvas.convertToBlob({ type: PNG_MIME }), size: { width: crop.width, height: crop.height } };
};

const overlayOf = (mask: EdgeMask): Promise<Blob> => {
  const ctx = context2d(mask);
  const image = ctx.createImageData(mask.width, mask.height);
  mask.pixels.forEach((on, i) => {
    if (!on) return;
    image.data.set([INK.blueprint.r, INK.blueprint.g, INK.blueprint.b, OVERLAY_ALPHA], i * 4);
  });
  ctx.putImageData(image, 0, 0);
  return ctx.canvas.convertToBlob({ type: PNG_MIME });
};

const traceLatest = async (jobId: number, settings: LineSettings): Promise<void> => {
  if (jobId < latestJob) return;
  if (photo.kind !== "ready") return reply({ kind: "failed", jobId, reason: photo.kind === "none" ? "noPhoto" : "undecodable" });
  const result = await render(photo.bitmap, settings, furniture).catch(() => undefined);
  reply(result ? { kind: "traced", jobId, ...result } : { kind: "failed", jobId, reason: "traceError" });
};

const select = async (jobId: number, selection: FurnitureSelection): Promise<boolean> => {
  if (photo.kind !== "ready") return false;
  try {
    reply({ kind: "progress", jobId, stage: "segmenting" });
    const mask = await segmenter.segment(photo.bitmap, selection);
    furniture = { mask, frame: selection.frame };
    if (jobId >= latestJob) reply({ kind: "outlined", jobId, overlay: await overlayOf(mask) });
    return true;
  } catch (error) {
    // Model and runtime errors are only visible here; keep them in the console for diagnosis.
    console.error(error);
    reply({ kind: "failed", jobId, reason: "segmentError" });
    return false;
  }
};

const handle = async (request: WorkerRequest): Promise<void> => {
  currentJob = request.jobId;
  switch (request.kind) {
    case "trace":
      return traceLatest(request.jobId, request.settings);
    case "deselect":
      furniture = undefined;
      return traceLatest(request.jobId, request.settings);
    case "select":
      if (request.jobId < latestSelect || request.jobId < latestLoad) return;
      if (await select(request.jobId, request.selection)) return traceLatest(request.jobId, request.settings);
      return;
    case "load": {
      if (request.jobId < latestLoad) return;
      const decoded = await decode(request.photo);
      if (photo.kind === "ready") photo.bitmap.close();
      photo = decoded ? { kind: "ready", bitmap: decoded } : { kind: "undecodable" };
      furniture = undefined;
      return traceLatest(request.jobId, request.settings);
    }
  }
};

self.onmessage = (event: MessageEvent<WorkerRequest>): void => {
  const request = event.data;
  latestJob = Math.max(latestJob, request.jobId);
  if (request.kind === "load") latestLoad = Math.max(latestLoad, request.jobId);
  if (request.kind === "select" || request.kind === "deselect") latestSelect = Math.max(latestSelect, request.jobId);
  queue = queue.then(() => handle(request));
};
