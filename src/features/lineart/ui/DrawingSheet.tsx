import { useState, type DragEvent, type ReactNode } from "react";
import styles from "./LineArtTool.module.css";
import { TEXTS, formatSize } from "./texts";
import type { Drawing } from "./useLineTracer";

type Props = Readonly<{
  name: string;
  /** How it is drawn, for the title block. */
  styleLabel: string;
  drawing: Drawing | undefined;
  busy: boolean;
  onDropFile: (file: File) => void;
  /** What the sheet shows: the drawing, or the photo while selecting the furniture. */
  children: ReactNode;
}>;

/** A draughtsman's sheet with its title block; accepts a dropped photo. */
export function DrawingSheet({ name, styleLabel, drawing, busy, onDropFile, children }: Props) {
  const [dragging, setDragging] = useState(false);
  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onDropFile(file);
  };
  return (
    <section className={`${styles.sheet} ${dragging ? styles.dropping : ""}`} onDragOver={onDragOver} onDragLeave={() => setDragging(false)} onDrop={onDrop}>
      <div className={styles.frame}>{children}</div>
      <dl className={styles.titleBlock}>
        <div>
          <dt>{TEXTS.titleBlock.piece}</dt>
          <dd>{name}</dd>
        </div>
        <div>
          <dt>{TEXTS.titleBlock.style}</dt>
          <dd>{styleLabel}</dd>
        </div>
        <div>
          <dt>{TEXTS.titleBlock.size}</dt>
          <dd>{drawing ? formatSize(drawing.size.width, drawing.size.height) : TEXTS.titleBlock.noSize}</dd>
        </div>
      </dl>
      <span className={`${styles.busy} ${busy ? styles.visible : ""}`} aria-hidden={!busy}>
        {TEXTS.busy}
      </span>
    </section>
  );
}
