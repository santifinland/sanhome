import type { DrawingMode } from "../domain/types";
import styles from "./LineArtTool.module.css";
import { MODE_LABELS, TEXTS } from "./texts";

const MODES: ReadonlyArray<DrawingMode> = ["plan", "trace"];

type Props = Readonly<{ value: DrawingMode; onChange: (mode: DrawingMode) => void }>;

export function ModeSwitch({ value, onChange }: Props) {
  return (
    <fieldset className={styles.styleSet}>
      <legend className={styles.heading}>{TEXTS.modeHeading}</legend>
      <div className={styles.segmented2}>
        {MODES.map((mode) => (
          <button key={mode} type="button" aria-pressed={mode === value} onClick={() => onChange(mode)}>
            {MODE_LABELS[mode]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
