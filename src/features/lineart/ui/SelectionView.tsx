import { useRef, useState, type PointerEvent } from "react";
import type { FurnitureSelection, PhotoPoint, PhotoRect } from "../domain/types";
import styles from "./LineArtTool.module.css";
import { TEXTS } from "./texts";

/** A press that moves less than this fraction of the photo width is a tap, not a frame. */
const TAP_TOLERANCE = 0.015;
const PERCENT = 100;

type Props = Readonly<{
  photoUrl: string;
  overlayUrl: string | undefined;
  selection: FurnitureSelection | undefined;
  /** Whether a tap adds the touched area to the furniture or removes it. */
  tapIncludes: boolean;
  onSelect: (selection: FurnitureSelection) => void;
}>;

const rectOf = (a: PhotoPoint, b: PhotoPoint): PhotoRect => ({
  left: Math.min(a.x, b.x),
  top: Math.min(a.y, b.y),
  right: Math.max(a.x, b.x),
  bottom: Math.max(a.y, b.y),
});

const pct = (v: number): string => `${v * PERCENT}%`;

/** The photo, where the user drags a frame around the furniture and taps to add or remove areas. */
export function SelectionView({ photoUrl, overlayUrl, selection, tapIncludes, onSelect }: Props) {
  const surface = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState<PhotoPoint | undefined>(undefined);
  const [draft, setDraft] = useState<PhotoRect | undefined>(undefined);

  const pointAt = (e: PointerEvent): PhotoPoint => {
    const box = surface.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    const clamp = (v: number): number => Math.min(1, Math.max(0, v));
    return { x: clamp((e.clientX - box.left) / box.width), y: clamp((e.clientY - box.top) / box.height) };
  };

  const onPointerDown = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setStart(pointAt(e));
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!start) return;
    const p = pointAt(e);
    if (Math.abs(p.x - start.x) > TAP_TOLERANCE || Math.abs(p.y - start.y) > TAP_TOLERANCE) setDraft(rectOf(start, p));
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!start) return;
    const p = pointAt(e);
    if (draft) onSelect({ frame: rectOf(start, p), taps: [] });
    else if (selection) onSelect({ ...selection, taps: [...selection.taps, { at: p, include: tapIncludes }] });
    setStart(undefined);
    setDraft(undefined);
  };

  const frame = draft ?? selection?.frame;
  return (
    <div
      ref={surface}
      className={styles.selection}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        setStart(undefined);
        setDraft(undefined);
      }}
    >
      <img className={styles.selectionPhoto} src={photoUrl} alt={TEXTS.originalAlt} draggable={false} />
      {overlayUrl && !draft && <img className={styles.selectionOverlay} src={overlayUrl} alt="" draggable={false} />}
      {frame && (
        <div className={styles.selectionFrame} style={{ left: pct(frame.left), top: pct(frame.top), width: pct(frame.right - frame.left), height: pct(frame.bottom - frame.top) }} />
      )}
      {!draft &&
        selection?.taps.map((t, i) => (
          <span key={i} className={`${styles.tap} ${t.include ? styles.tapInclude : styles.tapExclude}`} style={{ left: pct(t.at.x), top: pct(t.at.y) }} aria-hidden />
        ))}
    </div>
  );
}
