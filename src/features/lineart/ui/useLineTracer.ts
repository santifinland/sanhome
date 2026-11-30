import { useCallback, useEffect, useRef, useState } from "react";
import { TRACE_DEBOUNCE_MS } from "../domain/constants";
import type { FurnitureSelection, LineSettings, Size } from "../domain/types";
import type { FailureReason, ProgressStage, WorkerRequest, WorkerResponse } from "../worker/protocol";

export type Drawing = Readonly<{ url: string; png: Blob; size: Size }>;

/** idle: nothing pending; loading: decoding a new photo; tracing: redrawing; or a segmentation stage. */
export type TracerPhase = "idle" | "loading" | "tracing" | ProgressStage;

export type TracerState = Readonly<{
  phase: TracerPhase;
  drawing: Drawing | undefined;
  /** Translucent picture of the furniture found, to lay over the photo while selecting. */
  overlayUrl: string | undefined;
  failure: FailureReason | undefined;
}>;

export type LineTracer = Readonly<{
  state: TracerState;
  /** Decode a new photo and trace it with these settings. */
  load: (photo: Blob, settings: LineSettings) => void;
  /** Re-trace the current photo, debounced so dragging a slider does not queue dozens of jobs. */
  trace: (settings: LineSettings) => void;
  /** Find the furniture and draw only it. */
  select: (selection: FurnitureSelection, settings: LineSettings) => void;
  /** Draw the whole photo again. */
  deselect: (settings: LineSettings) => void;
}>;

/** A request before it is numbered; distributes over the union so each kind keeps its own fields. */
type Unnumbered<T> = T extends unknown ? Omit<T, "jobId"> : never;

const revoke = (url: string | undefined): void => {
  if (url) URL.revokeObjectURL(url);
};

const INITIAL: TracerState = { phase: "idle", drawing: undefined, overlayUrl: undefined, failure: undefined };

/** Owns the tracing worker; only replies to the latest request are applied, so a slow job never overwrites a newer one. */
export const useLineTracer = (): LineTracer => {
  const worker = useRef<Worker | undefined>(undefined);
  const latestJob = useRef(0);
  const debounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [state, setState] = useState<TracerState>(INITIAL);

  useEffect(() => {
    const w = new Worker(new URL("../worker/lineart.worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const reply = event.data;
      if (reply.jobId !== latestJob.current) return;
      setState((s) => {
        switch (reply.kind) {
          case "traced":
            return { ...s, phase: "idle", failure: undefined, drawing: { url: URL.createObjectURL(reply.png), png: reply.png, size: reply.size } };
          case "outlined":
            return { ...s, phase: "tracing", overlayUrl: URL.createObjectURL(reply.overlay) };
          case "progress":
            return { ...s, phase: reply.stage };
          case "failed":
            return { ...s, phase: "idle", failure: reply.reason };
        }
      });
    };
    worker.current = w;
    return () => {
      clearTimeout(debounce.current);
      w.terminate();
      worker.current = undefined;
    };
  }, []);

  /** Sends at once (cancelling a pending debounced trace) and marks the request as the one whose replies count. */
  const send = useCallback((request: Unnumbered<WorkerRequest>, phase: TracerPhase, clearOverlay: boolean) => {
    clearTimeout(debounce.current);
    latestJob.current += 1;
    setState((s) => ({ ...s, phase, failure: undefined, overlayUrl: clearOverlay ? undefined : s.overlayUrl }));
    const numbered: WorkerRequest = { ...request, jobId: latestJob.current };
    worker.current?.postMessage(numbered);
  }, []);

  const load = useCallback((photo: Blob, settings: LineSettings) => send({ kind: "load", photo, settings }, "loading", true), [send]);
  const select = useCallback((selection: FurnitureSelection, settings: LineSettings) => send({ kind: "select", selection, settings }, "segmenting", false), [send]);
  const deselect = useCallback((settings: LineSettings) => send({ kind: "deselect", settings }, "tracing", true), [send]);

  const trace = useCallback((settings: LineSettings) => {
    clearTimeout(debounce.current);
    latestJob.current += 1;
    const jobId = latestJob.current;
    setState((s) => ({ ...s, phase: s.phase === "idle" ? "tracing" : s.phase }));
    debounce.current = setTimeout(() => worker.current?.postMessage({ kind: "trace", jobId, settings } satisfies WorkerRequest), TRACE_DEBOUNCE_MS);
  }, []);

  // Each picture owns an object URL; release it once a newer one replaces it or the tool unmounts.
  const drawingUrl = state.drawing?.url;
  useEffect(() => () => revoke(drawingUrl), [drawingUrl]);
  const overlayUrl = state.overlayUrl;
  useEffect(() => () => revoke(overlayUrl), [overlayUrl]);

  return { state, load, trace, select, deselect };
};
