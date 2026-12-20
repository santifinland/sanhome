import { useEffect, useMemo, useState } from "react";
import { saveFile } from "../../../shared/saveFile";
import { INK } from "../../lineart/domain/constants";
import type { Rgb } from "../../lineart/domain/types";
import { COMPOSITIONS } from "../domain/compositions";
import { composeDrawing } from "../domain/composeDrawing";
import { drawingSvg, sheetFrame } from "../domain/drawingSvg";
import type { Composition, ModuleSpec } from "../domain/types";
import styles from "./CatalogTool.module.css";
import { PNG_MIME, PNG_PX_PER_MM, SVG_MIME, fileNameFor, svgToPng } from "./exportFiles";
import { TEXTS } from "./texts";

const SVG_EXTENSION = "svg";
const PNG_EXTENSION = "png";

const css = (c: Rgb): string => `rgb(${c.r} ${c.g} ${c.b})`;

/** Each distinct module of a composition once, in order of first appearance. */
const distinctModules = (composition: Composition): ReadonlyArray<ModuleSpec> => [...new Set(composition.columns.flat())];

export function CatalogTool() {
  const [composition, setComposition] = useState<Composition>(COMPOSITIONS[0] ?? { name: "", columns: [] });
  const [dimensions, setDimensions] = useState(true);
  const [blueInk, setBlueInk] = useState(false);
  const [transparentBackground, setTransparentBackground] = useState(false);

  const drawing = useMemo(() => composeDrawing(composition), [composition]);
  const svg = useMemo(
    () => drawingSvg(drawing, { ink: css(blueInk ? INK.blueprint : INK.black), paper: css(INK.paper), transparentBackground, dimensions }),
    [drawing, blueInk, transparentBackground, dimensions],
  );
  const frame = sheetFrame(drawing, dimensions);
  const url = useMemo(() => URL.createObjectURL(new Blob([svg], { type: SVG_MIME })), [svg]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  const savePng = async () => {
    const png = await svgToPng(svg, Math.round(frame.width * PNG_PX_PER_MM), Math.round(frame.height * PNG_PX_PER_MM));
    await saveFile(png, fileNameFor(composition.name, PNG_EXTENSION), PNG_MIME);
  };

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{TEXTS.title}</h1>
      <p className={styles.subtitle}>{TEXTS.subtitle}</p>
      <div className={styles.layout}>
        <section className={styles.sheet}>
          <img className={styles.drawing} src={url} width={frame.width} height={frame.height} alt={TEXTS.drawingAlt} />
        </section>
        <aside className={styles.panel}>
          <label className={styles.field}>
            {TEXTS.composition}
            <select value={composition.name} onChange={(e) => setComposition(COMPOSITIONS.find((c) => c.name === e.currentTarget.value) ?? composition)}>
              {COMPOSITIONS.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <div>
            <h2 className={styles.heading}>{TEXTS.modules}</h2>
            <ul className={styles.modules}>
              {distinctModules(composition).map((m) => (
                <li key={m.id}>
                  <b>{m.id}</b> {m.name} · {m.width} × {m.depth} × {m.height} {TEXTS.sizeUnit}
                </li>
              ))}
            </ul>
          </div>
          <label className={styles.check}>
            <input type="checkbox" checked={dimensions} onChange={(e) => setDimensions(e.currentTarget.checked)} />
            {TEXTS.dimensions}
          </label>
          <label className={styles.check}>
            <input type="checkbox" checked={blueInk} onChange={(e) => setBlueInk(e.currentTarget.checked)} />
            {TEXTS.blueInk}
          </label>
          <label className={styles.check}>
            <input type="checkbox" checked={transparentBackground} onChange={(e) => setTransparentBackground(e.currentTarget.checked)} />
            {TEXTS.transparentBackground}
          </label>
          <div className={styles.row}>
            <button className={styles.button} type="button" onClick={() => void saveFile(new Blob([svg], { type: SVG_MIME }), fileNameFor(composition.name, SVG_EXTENSION), SVG_MIME)}>
              {TEXTS.saveSvg}
            </button>
            <button className={styles.button} type="button" onClick={() => void savePng()}>
              {TEXTS.savePng}
            </button>
          </div>
          <p className={styles.note}>{TEXTS.source}</p>
        </aside>
      </div>
    </main>
  );
}
