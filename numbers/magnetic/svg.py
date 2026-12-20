"""One SVG per piece, at real size in millimetres: the front as it is seen and the magnets as dashed
circles (they are hidden inside the piece)."""

from pathlib import Path

from shapely.geometry import Polygon
from shapely.geometry.base import BaseGeometry

from magnetic.constants import PREVIEW_BLACK, PREVIEW_BLUE, PREVIEW_MAGNET, SVG_MARGIN
from magnetic.solids import POCKET_DIAMETER, Piece

MAGNET_STROKE_WIDTH = 0.6  # mm
MAGNET_DASH = "2 1.5"  # mm on, mm off


def ring(coords: list[tuple[float, float]], top: float) -> str:
    """SVG y grows downwards: flip each point around the top of the piece."""
    return "M " + " L ".join(f"{x:.2f} {top - y:.2f}" for x, y in coords) + " Z"


def path(shape: BaseGeometry, top: float, colour: str) -> str:
    polygons: list[Polygon] = list(getattr(shape, "geoms", [shape]))
    d = " ".join(ring(list(p.exterior.coords), top) + " " + " ".join(ring(list(h.coords), top) for h in p.interiors)
                 for p in polygons)
    return f'<path d="{d}" fill="{colour}" fill-rule="evenodd"/>'


def svg_of(piece: Piece) -> str:
    x0, y0, x1, y1 = piece.silhouette.bounds
    left, top = x0 - SVG_MARGIN, y1 + SVG_MARGIN
    width, height = x1 - x0 + 2 * SVG_MARGIN, y1 - y0 + 2 * SVG_MARGIN
    body = [path(piece.silhouette, top, PREVIEW_BLUE)]
    if piece.glyph.is_symbol:
        body.append(path(piece.face, top, PREVIEW_BLACK))
    body += [f'<circle cx="{x:.2f}" cy="{top - y:.2f}" r="{POCKET_DIAMETER / 2:.2f}" fill="none" '
             f'stroke="{PREVIEW_MAGNET}" stroke-width="{MAGNET_STROKE_WIDTH}" stroke-dasharray="{MAGNET_DASH}"/>'
             for x, y in piece.magnets]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{width:.1f}mm" height="{height:.1f}mm" '
            f'viewBox="{left:.2f} 0 {width:.2f} {height:.2f}">\n<title>{piece.glyph.label}</title>\n'
            + "\n".join(body) + "\n</svg>\n")


def save_all(pieces: list[Piece], folder: Path) -> None:
    folder.mkdir(exist_ok=True)
    for old in folder.glob("*.svg"):
        old.unlink()
    for piece in pieces:
        (folder / f"{piece.glyph.name}.svg").write_text(svg_of(piece))
