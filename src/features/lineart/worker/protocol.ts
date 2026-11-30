import type { FurnitureSelection, LineSettings, Size } from "../domain/types";

/**
 * Main thread → worker. Every request carries the current settings and ends in a fresh drawing.
 * load: decode a new photo (clears the selection); trace: redraw; select: find the furniture and draw only it;
 * deselect: back to the whole photo.
 */
export type WorkerRequest =
  | Readonly<{ kind: "load"; jobId: number; photo: Blob; settings: LineSettings }>
  | Readonly<{ kind: "trace"; jobId: number; settings: LineSettings }>
  | Readonly<{ kind: "select"; jobId: number; selection: FurnitureSelection; settings: LineSettings }>
  | Readonly<{ kind: "deselect"; jobId: number; settings: LineSettings }>;

export type ProgressStage = "downloadingModel" | "analyzing" | "segmenting";

/** Worker → main thread, always about one jobId. */
export type WorkerResponse =
  | Readonly<{ kind: "traced"; jobId: number; png: Blob; size: Size }>
  /** The furniture found, as a translucent overlay the size of the photo's aspect, to show over it while selecting. */
  | Readonly<{ kind: "outlined"; jobId: number; overlay: Blob }>
  | Readonly<{ kind: "progress"; jobId: number; stage: ProgressStage }>
  | Readonly<{ kind: "failed"; jobId: number; reason: FailureReason }>;

export type FailureReason = "undecodable" | "noPhoto" | "traceError" | "segmentError";
