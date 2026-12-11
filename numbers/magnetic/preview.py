"""Front view of every piece with its magnets drawn as outlines (they are hidden inside)."""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")  # files only, no window
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib.axes import Axes  # noqa: E402
from matplotlib.patches import Circle, Polygon  # noqa: E402
from shapely.geometry.base import BaseGeometry  # noqa: E402

from magnetic.constants import (PREVIEW_BACKGROUND, PREVIEW_BLACK, PREVIEW_BLUE, PREVIEW_COLUMNS,  # noqa: E402
                                PREVIEW_DPI, PREVIEW_MAGNET, PREVIEW_MARGIN)
from magnetic.solids import POCKET_DIAMETER, Piece  # noqa: E402

TILE_SIZE = 3.2  # inches per piece in the figure


def paint(ax: Axes, shape: BaseGeometry, colour: str) -> None:
    for polygon in getattr(shape, "geoms", [shape]):
        ax.add_patch(Polygon(np.array(polygon.exterior.coords), closed=True, fc=colour, ec="none"))
        for hole in polygon.interiors:
            ax.add_patch(Polygon(np.array(hole.coords), closed=True, fc=PREVIEW_BACKGROUND, ec="none"))


def draw(ax: Axes, piece: Piece, extent: float) -> None:
    ax.set_facecolor(PREVIEW_BACKGROUND)
    paint(ax, piece.silhouette, PREVIEW_BLUE)
    if piece.glyph.is_symbol:
        paint(ax, piece.face, PREVIEW_BLACK)
    for centre in piece.magnets:
        ax.add_patch(Circle(centre, POCKET_DIAMETER / 2, fc="none", ec=PREVIEW_MAGNET, ls="--"))
    x0, y0, x1, y1 = piece.silhouette.bounds
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    ax.set_xlim(cx - extent, cx + extent)
    ax.set_ylim(cy - extent, cy + extent)
    ax.set_aspect("equal")
    ax.set_xticks([])
    ax.set_yticks([])
    ax.set_title(piece.glyph.label, color="w")


def save(pieces: list[Piece], path: Path) -> None:
    rows = -(-len(pieces) // PREVIEW_COLUMNS)
    fig, axes = plt.subplots(rows, PREVIEW_COLUMNS, figsize=(PREVIEW_COLUMNS * TILE_SIZE, rows * TILE_SIZE),
                             facecolor=PREVIEW_BACKGROUND)
    extent = max(max(p.silhouette.bounds[2] - p.silhouette.bounds[0], p.silhouette.bounds[3] - p.silhouette.bounds[1])
                 for p in pieces) / 2 + PREVIEW_MARGIN  # same scale for every tile
    for ax, piece in zip(axes.flat, pieces):
        draw(ax, piece, extent)
    for ax in list(axes.flat)[len(pieces):]:
        ax.set_visible(False)
    fig.tight_layout()
    fig.savefig(path, dpi=PREVIEW_DPI, facecolor=PREVIEW_BACKGROUND)
