import { PRESETS, RANGES, type PresetName } from "../domain/constants";
import type { LineSettings } from "../domain/types";
import { CheckField } from "./CheckField";
import styles from "./LineArtTool.module.css";
import { ModeSwitch } from "./ModeSwitch";
import { RangeField } from "./RangeField";
import { StyleSwitch } from "./StyleSwitch";
import { PIXELS_UNIT, TEXTS } from "./texts";

const PRESET_NAMES = Object.keys(PRESETS) as ReadonlyArray<PresetName>;
const SIGMA_DECIMALS = 1;

/** The furniture-selection part of the panel. */
export type SelectionControls = Readonly<{
  selecting: boolean;
  onToggleSelecting: () => void;
  hasSelection: boolean;
  onClearSelection: () => void;
  tapIncludes: boolean;
  onTapIncludes: (include: boolean) => void;
}>;

type Props = Readonly<{
  settings: LineSettings;
  onChange: (settings: LineSettings) => void;
  selection: SelectionControls;
  onPickFile: (file: File) => void;
  canSave: boolean;
  onSave: () => void;
  message: string;
}>;

export function ControlsPanel({ settings, onChange, selection, onPickFile, canSave, onSave, message }: Props) {
  const set = <K extends keyof LineSettings>(key: K) => (value: LineSettings[K]) => onChange({ ...settings, [key]: value });
  const c = TEXTS.controls;
  const tracing = settings.mode === "trace";
  return (
    <aside className={styles.panel}>
      <div className={styles.row}>
        <label className={styles.button}>
          {TEXTS.pickPhoto}
          <input
            className={styles.fileInput}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              if (file) onPickFile(file);
            }}
          />
        </label>
        <button className={styles.ghost} type="button" aria-pressed={selection.selecting} onClick={selection.onToggleSelecting}>
          {selection.selecting ? TEXTS.showDrawing : TEXTS.selectFurniture}
        </button>
      </div>

      {selection.selecting && (
        <div className={styles.selectTools}>
          <p className={styles.hint}>{TEXTS.selectHint}</p>
          <fieldset className={styles.segmented2}>
            <button type="button" aria-pressed={selection.tapIncludes} onClick={() => selection.onTapIncludes(true)}>
              {TEXTS.tapInclude}
            </button>
            <button type="button" aria-pressed={!selection.tapIncludes} onClick={() => selection.onTapIncludes(false)}>
              {TEXTS.tapExclude}
            </button>
          </fieldset>
        </div>
      )}
      {selection.hasSelection && (
        <button className={styles.ghost} type="button" onClick={selection.onClearSelection}>
          {TEXTS.clearSelection}
        </button>
      )}

      <output className={styles.message}>{message}</output>

      <ModeSwitch value={settings.mode} onChange={set("mode")} />

      {tracing && <StyleSwitch value={settings.style} onChange={set("style")} />}
      {tracing && <CheckField label={c.straightOnly} checked={settings.straightOnly} onChange={set("straightOnly")} />}
      {tracing && settings.straightOnly && (
        <RangeField label={c.minLinePx} value={settings.minLinePx} range={RANGES.minLinePx} display={`${settings.minLinePx} ${PIXELS_UNIT}`} onChange={set("minLinePx")} />
      )}
      <RangeField label={c.sensitivity} value={settings.sensitivity} range={RANGES.sensitivity} display={String(settings.sensitivity)} onChange={set("sensitivity")} />
      <RangeField label={c.blurSigma} value={settings.blurSigma} range={RANGES.blurSigma} display={settings.blurSigma.toFixed(SIGMA_DECIMALS)} onChange={set("blurSigma")} />
      {tracing && (
        <RangeField label={c.minSpecklePx} value={settings.minSpecklePx} range={RANGES.minSpecklePx} display={`${settings.minSpecklePx} ${PIXELS_UNIT}`} onChange={set("minSpecklePx")} />
      )}
      <RangeField label={c.thickness} value={settings.thickness} range={RANGES.thickness} display={TEXTS.thickness[settings.thickness] ?? ""} onChange={set("thickness")} />
      <RangeField label={c.workingSizePx} value={settings.workingSizePx} range={RANGES.workingSizePx} display={`${settings.workingSizePx} ${PIXELS_UNIT}`} onChange={set("workingSizePx")} />
      <CheckField label={c.blueInk} checked={settings.blueInk} onChange={set("blueInk")} />
      <CheckField label={c.transparentBackground} checked={settings.transparentBackground} onChange={set("transparentBackground")} />

      {tracing && (
        <div className={styles.row}>
          {PRESET_NAMES.map((name) => (
            <button key={name} className={styles.ghost} type="button" onClick={() => onChange({ ...settings, ...PRESETS[name] })}>
              {TEXTS.presets[name]}
            </button>
          ))}
        </div>
      )}

      <button className={styles.button} type="button" disabled={!canSave} onClick={onSave}>
        {TEXTS.save}
      </button>
    </aside>
  );
}
