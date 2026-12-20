// Finds the furniture with SlimSAM (Segment Anything, distilled to ~14 MB), entirely on the device.
// transformers.js types its SAM processor and model outputs loosely; this file is the only place that touches
// them, and it hands the rest of the app a plain EdgeMask.
import { RawImage, SamImageProcessor, SamModel, Tensor, type ProgressInfo } from "@huggingface/transformers";
import { SEGMENT_SIDE_PX } from "../domain/constants";
import type { EdgeMask, FurnitureSelection, PhotoPoint, PhotoRect, Size } from "../domain/types";
import { workingSize } from "../domain/workingSize";

const MODEL_ID = "Xenova/slimsam-77-uniform";
/** 8-bit weights: the mask differs from full precision in under 0.5 % of pixels, at a third of the download. */
const MODEL_DTYPE = "q8";
const RGBA = 4;
/** SAM prompt labels: points inside or outside the object, and a box given as its two corners. */
const INCLUDE_LABEL = 1;
const EXCLUDE_LABEL = 0;
const BOX_TOP_LEFT_LABEL = 2;
const BOX_BOTTOM_RIGHT_LABEL = 3;
/** A candidate mask with more than this fraction of its area outside the user's frame is not the framed furniture. */
const MAX_SPILL = 0.05;

type Prepared = Readonly<{
  size: Size;
  embeddings: Readonly<{ image_embeddings: Tensor; image_positional_embeddings: Tensor }>;
  originalSizes: [number, number][];
  reshapedSizes: [number, number][];
}>;

type SamParts = Readonly<{ model: SamModel; processor: SamImageProcessor }>;

export type SegmenterProgress = "downloadingModel" | "analyzing";

/** WebGPU only when the browser actually hands out an adapter (many phones and headless browsers expose the API without one). */
const pickDevice = async (): Promise<"webgpu" | "wasm"> => {
  try {
    return (await navigator.gpu?.requestAdapter()) ? "webgpu" : "wasm";
  } catch {
    return "wasm";
  }
};

const loadParts = async (onProgress: (stage: SegmenterProgress) => void): Promise<SamParts> => {
  const progress = (info: ProgressInfo): void => {
    if (info.status === "progress") onProgress("downloadingModel");
  };
  const device = await pickDevice();
  const [model, processor] = await Promise.all([
    SamModel.from_pretrained(MODEL_ID, { dtype: MODEL_DTYPE, device, progress_callback: progress }) as Promise<SamModel>,
    SamImageProcessor.from_pretrained(MODEL_ID, { progress_callback: progress }) as Promise<SamImageProcessor>,
  ]);
  return { model, processor };
};

const toPixels = (p: PhotoPoint, size: Size): [number, number] => [p.x * size.width, p.y * size.height];

const inFrame = (i: number, size: Size, frame: PhotoRect): boolean => {
  const x = (i % size.width) / size.width;
  const y = Math.floor(i / size.width) / size.height;
  return x >= frame.left && x <= frame.right && y >= frame.top && y <= frame.bottom;
};

/**
 * The model returns three candidates (part, larger part, whole). The user framed the furniture, so the answer is the
 * largest candidate that stays inside the frame (spill under MAX_SPILL), cut to the frame; if all spill, the one that
 * spills least. data holds the binarised masks back to back; only truthiness matters (its element type varies).
 */
const pickMask = (data: ArrayLike<unknown>, candidates: number, size: Size, frame: PhotoRect): EdgeMask => {
  const area = size.width * size.height;
  const stats = Array.from({ length: candidates }, (_, k) => {
    let inside = 0;
    let outside = 0;
    for (let i = 0; i < area; i++) {
      if (!data[k * area + i]) continue;
      if (inFrame(i, size, frame)) inside++;
      else outside++;
    }
    return { k, inside, spill: outside / Math.max(1, inside + outside) };
  });
  const contained = stats.filter((c) => c.spill <= MAX_SPILL).sort((a, b) => b.inside - a.inside);
  const best = contained[0] ?? [...stats].sort((a, b) => a.spill - b.spill)[0];
  const k = best?.k ?? 0;
  return { ...size, pixels: Uint8Array.from({ length: area }, (_, i) => (data[k * area + i] && inFrame(i, size, frame) ? 1 : 0)) };
};

/** One segmenter per worker: the model loads on first use, and each photo is analysed once for any number of selections. */
export const createSegmenter = (onProgress: (stage: SegmenterProgress) => void) => {
  let parts: Promise<SamParts> | undefined;
  let prepared: { photo: ImageBitmap; result: Promise<Prepared> } | undefined;

  const prepare = (photo: ImageBitmap): Promise<Prepared> => {
    if (prepared?.photo === photo) return prepared.result;
    const result = (async (): Promise<Prepared> => {
      parts ??= loadParts(onProgress);
      const { model, processor } = await parts;
      onProgress("analyzing");
      const size = workingSize(photo, SEGMENT_SIDE_PX);
      const canvas = new OffscreenCanvas(size.width, size.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas unavailable");
      ctx.drawImage(photo, 0, 0, size.width, size.height);
      const image = new RawImage(ctx.getImageData(0, 0, size.width, size.height).data, size.width, size.height, RGBA).rgb();
      const inputs = await processor(image);
      return {
        size,
        embeddings: await model.get_image_embeddings(inputs),
        originalSizes: inputs.original_sizes,
        reshapedSizes: inputs.reshaped_input_sizes,
      };
    })();
    prepared = { photo, result };
    return result;
  };

  /** Mask of the selected furniture at segmentation size (SEGMENT_SIDE_PX on the long side). */
  const segment = async (photo: ImageBitmap, selection: FurnitureSelection): Promise<EdgeMask> => {
    const { size, embeddings, originalSizes, reshapedSizes } = await prepare(photo);
    const { model, processor } = await (parts ?? loadParts(onProgress));
    const { frame } = selection;
    const centre = { x: (frame.left + frame.right) / 2, y: (frame.top + frame.bottom) / 2 };
    // This SAM export takes the frame as two labelled corner points (it ignores a separate box input).
    const prompts: ReadonlyArray<readonly [PhotoPoint, number]> = [
      [{ x: frame.left, y: frame.top }, BOX_TOP_LEFT_LABEL],
      [{ x: frame.right, y: frame.bottom }, BOX_BOTTOM_RIGHT_LABEL],
      [centre, INCLUDE_LABEL],
      ...selection.taps.map((t): readonly [PhotoPoint, number] => [t.at, t.include ? INCLUDE_LABEL : EXCLUDE_LABEL]),
    ];
    // The image is already resized to the model's input size, so pixel coordinates need no further scaling.
    const outputs = await model({
      ...embeddings,
      input_points: new Tensor("float32", Float32Array.from(prompts.flatMap(([p]) => toPixels(p, size))), [1, 1, prompts.length, 2]),
      input_labels: new Tensor("int64", BigInt64Array.from(prompts.map(([, label]) => BigInt(label))), [1, 1, prompts.length]),
    });
    const [masks] = await processor.post_process_masks(outputs.pred_masks, originalSizes, reshapedSizes);
    if (!masks) throw new Error("SAM returned no mask");
    return pickMask(masks.data, masks.dims[1] ?? 1, size, frame);
  };

  return { segment };
};

export type Segmenter = ReturnType<typeof createSegmenter>;
