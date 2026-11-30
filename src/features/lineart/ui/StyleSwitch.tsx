import type { EdgeStyle } from "../domain/types";
import styles from "./LineArtTool.module.css";
import { STYLE_LABELS, TEXTS } from "./texts";

const STYLES: ReadonlyArray<EdgeStyle> = ["technical", "sketch", "both"];

type Props = Readonly<{ value: EdgeStyle; onChange: (style: EdgeStyle) => void }>;

export function StyleSwitch({ value, onChange }: Props) {
  return (
    <fieldset className={styles.styleSet}>
      <legend className={styles.heading}>{TEXTS.styleHeading}</legend>
      <div className={styles.segmented}>
        {STYLES.map((style) => (
          <button key={style} type="button" aria-pressed={style === value} onClick={() => onChange(style)}>
            {STYLE_LABELS[style]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
