import { useEffect, useState } from "react";
import { saveFile } from "../../../shared/saveFile";
import { DEFAULT_SETTINGS, PNG_MIME } from "../domain/constants";
import type { FurnitureSelection, LineSettings } from "../domain/types";
import { drawingFileName, looksLikeHeic, photoName } from "../photo/photoName";
import { samplePhoto } from "../photo/samplePhoto";
import { ControlsPanel } from "./ControlsPanel";
import { DrawingSheet } from "./DrawingSheet";
import styles from "./LineArtTool.module.css";
import { SelectionView } from "./SelectionView";
import { MODE_LABELS, STYLE_LABELS, TEXTS } from "./texts";
import { useLineTracer, type TracerState } from "./useLineTracer";

/** The photo being drawn; previewUrl shows it while selecting and is released when the photo is replaced. */
type Photo = Readonly<{ blob: Blob; name: string; isHeic: boolean; previewUrl: string }>;

const makePhoto = (blob: Blob, name: string, isHeic: boolean): Photo => ({ blob, name, isHeic, previewUrl: URL.createObjectURL(blob) });

const statusMessage = (state: TracerState, photo: Photo | undefined): string => {
  const { phase, failure } = state;
  if (phase === "loading" || phase === "downloadingModel" || phase === "analyzing" || phase === "segmenting") return TEXTS.messages[phase];
  if (failure === "undecodable") return photo?.isHeic ? TEXTS.messages.heic : TEXTS.messages.undecodable;
  return failure ? TEXTS.messages[failure] : "";
};

export function LineArtTool() {
  const [photo, setPhoto] = useState<Photo | undefined>(undefined);
  const [settings, setSettings] = useState<LineSettings>(DEFAULT_SETTINGS);
  const [selecting, setSelecting] = useState(false);
  const [selection, setSelection] = useState<FurnitureSelection | undefined>(undefined);
  const [tapIncludes, setTapIncludes] = useState(true);
  const { state, load, trace, select, deselect } = useLineTracer();

  // Start with the example sideboard so the tool shows what it does before any photo is chosen.
  useEffect(() => {
    let cancelled = false;
    void samplePhoto().then((blob) => {
      if (cancelled) return;
      setPhoto(makePhoto(blob, TEXTS.sampleName, false));
      load(blob, DEFAULT_SETTINGS);
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  useEffect(() => () => photo && URL.revokeObjectURL(photo.previewUrl), [photo]);

  const choosePhoto = (file: File) => {
    setPhoto(makePhoto(file, photoName(file.name, TEXTS.fallbackName), looksLikeHeic(file)));
    setSelection(undefined);
    setSelecting(true);
    load(file, settings);
  };

  const changeSettings = (next: LineSettings) => {
    setSettings(next);
    trace(next);
  };

  const chooseFurniture = (next: FurnitureSelection) => {
    setSelection(next);
    select(next, settings);
  };

  const clearSelection = () => {
    setSelection(undefined);
    deselect(settings);
  };

  const drawing = state.drawing;

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{TEXTS.title}</h1>
      <p className={styles.subtitle}>{TEXTS.subtitle}</p>
      <div className={styles.layout}>
        <DrawingSheet name={photo?.name ?? TEXTS.sampleName} styleLabel={settings.mode === "plan" ? MODE_LABELS.plan : STYLE_LABELS[settings.style]} drawing={drawing} busy={state.phase !== "idle"} onDropFile={choosePhoto}>
          {selecting && photo ? (
            <SelectionView photoUrl={photo.previewUrl} overlayUrl={state.overlayUrl} selection={selection} tapIncludes={tapIncludes} onSelect={chooseFurniture} />
          ) : (
            drawing && <img className={styles.drawing} src={drawing.url} width={drawing.size.width} height={drawing.size.height} alt={TEXTS.drawingAlt} />
          )}
        </DrawingSheet>
        <ControlsPanel
          settings={settings}
          onChange={changeSettings}
          selection={{
            selecting,
            onToggleSelecting: () => setSelecting((v) => !v),
            hasSelection: selection !== undefined,
            onClearSelection: clearSelection,
            tapIncludes,
            onTapIncludes: setTapIncludes,
          }}
          onPickFile={choosePhoto}
          canSave={drawing !== undefined}
          onSave={() => drawing && void saveFile(drawing.png, drawingFileName(photo?.name ?? TEXTS.fallbackName), PNG_MIME)}
          message={statusMessage(state, photo)}
        />
      </div>
      <div className={styles.help}>
        {TEXTS.help.map((h) => (
          <p key={h.title}>
            <b>{h.title}</b>
            {h.body}
          </p>
        ))}
      </div>
    </main>
  );
}
