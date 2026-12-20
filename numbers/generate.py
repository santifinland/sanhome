"""Generate every magnetic piece: STL files, one SVG per piece, the preview and the print heights.

Usage: pip install -r requirements.txt && python generate.py"""

from pathlib import Path

from magnetic.constants import LAYER_HEIGHT, PREVIEW_FILE, STL_DIR, SVG_DIR
from magnetic.glyphs import GLYPHS
from magnetic.preview import save
from magnetic.svg import save_all
from magnetic.solids import (COLOUR_CHANGE, PAUSE_LAYER, POCKET_TOP, TOTAL_HEIGHT, build,
                             magnet_spread, min_wall)

HERE = Path(__file__).parent


def main() -> None:
    out = HERE / STL_DIR
    out.mkdir(exist_ok=True)
    for old in out.glob("*.stl"):
        old.unlink()
    pieces = [build(g) for g in GLYPHS]
    for piece in pieces:
        for part in piece.parts:
            part.mesh.export(out / part.file_name)
        w, h = (piece.silhouette.bounds[2] - piece.silhouette.bounds[0],
                piece.silhouette.bounds[3] - piece.silhouette.bounds[1])
        print(f"{piece.glyph.label}  {w:5.1f} x {h:5.1f} mm  magnets {magnet_spread(piece):4.1f} mm apart"
              f"  min wall {min_wall(piece):.1f} mm")
    save(pieces, HERE / PREVIEW_FILE)
    save_all(pieces, HERE / SVG_DIR)
    print(f"\nThickness {TOTAL_HEIGHT} mm. Pause before layer {PAUSE_LAYER} "
          f"(Bambu slider {POCKET_TOP + LAYER_HEIGHT:.2f} mm). Symbols: black to blue at {COLOUR_CHANGE} mm.")


if __name__ == "__main__":
    main()
