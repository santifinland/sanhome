import styles from "./LineArtTool.module.css";

type Props = Readonly<{ label: string; checked: boolean; onChange: (checked: boolean) => void }>;

export function CheckField({ label, checked, onChange }: Props) {
  return (
    <label className={styles.check}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.currentTarget.checked)} /> {label}
    </label>
  );
}
