import type { RangeSpec } from "../domain/constants";
import styles from "./LineArtTool.module.css";

type Props = Readonly<{
  label: string;
  value: number;
  range: RangeSpec;
  display: string;
  onChange: (value: number) => void;
}>;

export function RangeField({ label, value, range, display, onChange }: Props) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldHead}>
        {label} <output className={styles.fieldValue}>{display}</output>
      </span>
      <input
        type="range"
        min={range.min}
        max={range.max}
        step={range.step}
        value={value}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
    </label>
  );
}
