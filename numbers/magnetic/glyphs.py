"""Drawing of every piece. A piece is a set of strokes (centrelines thickened to STROKE with square ends)
plus, where a shape is not a stroke, plain polygons. Digits are drawn in a unit box (x and y from 0 to 1)
mapped onto the centreline box, so every digit shares height, width and stroke; their outline spans
0..DIGIT_WIDTH by 0..DIGIT_HEIGHT. The 1 is the v3 drawing, kept as printed. Symbols are drawn in
millimetres around (0, 0).

The coordinates below are the drawing itself: they are data, like a font file, not tunable parameters."""

from dataclasses import dataclass
from math import cos, radians, sin

from magnetic.constants import (ARC_SEGMENTS, CENTERLINE_HEIGHT, CENTERLINE_WIDTH, DIVIDE_DOT_OFFSET,
                                EQUALS_HALF_GAP, STROKE, SYMBOL_ARM)

Point2 = tuple[float, float]
Stroke = tuple[Point2, ...]  # one point = a square dot; two or more = a polyline
Outline = tuple[Point2, ...]  # a closed polygon


@dataclass(frozen=True)
class Glyph:
    name: str  # used in file names
    label: str  # shown in the preview
    strokes: tuple[Stroke, ...]  # magnets are placed along these centrelines
    polygons: tuple[Outline, ...]
    is_symbol: bool


def arc(center: Point2, radii: Point2, start_deg: float, end_deg: float) -> Stroke:
    """Elliptical arc from start to end angle (counter-clockwise if end > start)."""
    steps = max(2, round(abs(end_deg - start_deg) / 360 * ARC_SEGMENTS))
    angles = [radians(start_deg + (end_deg - start_deg) * i / steps) for i in range(steps + 1)]
    return tuple((center[0] + radii[0] * cos(a), center[1] + radii[1] * sin(a)) for a in angles)


def to_mm(stroke: Stroke) -> Stroke:
    return tuple((STROKE / 2 + x * CENTERLINE_WIDTH, STROKE / 2 + y * CENTERLINE_HEIGHT) for x, y in stroke)


def rotate_half_turn(stroke: Stroke) -> Stroke:
    return tuple((1 - x, 1 - y) for x, y in stroke)


SIX_LOOP = arc((0.5, 0.3), (0.5, 0.3), 0, 360)
SIX_STEM = arc((1.0, 0.3), (1.0, 0.7), 110, 180)  # ends on the loop: a joint, cut flat

DIGIT_STROKES: dict[str, tuple[Stroke, ...]] = {
    "0": (arc((0.5, 0.5), (0.5, 0.5), 0, 360),),
    "2": (arc((0.5, 0.72), (0.5, 0.28), 165, -25) + ((0.0, 0.0), (1.0, 0.0)),),
    "3": (((0.0, 1.0), (1.0, 1.0), (0.45, 0.6)) + arc((0.5, 0.3), (0.5, 0.3), 90, -150),),
    "4": (((0.0, 1.0), (0.0, 0.3), (1.2, 0.3)), ((0.8, 1.0), (0.8, 0.0))),  # open top, a bit wider
    "5": (((1.0, 1.0), (0.05, 1.0), (0.05, 0.6)) + arc((0.5, 0.3), (0.5, 0.3), 115, -150),),
    "6": (SIX_LOOP, SIX_STEM),
    "7": (((0.0, 1.0), (1.0, 1.0), (0.3, 0.0)),),
    "8": (arc((0.5, 0.765), (0.46, 0.235), 0, 360), arc((0.5, 0.265), (0.5, 0.265), 0, 360)),
    "9": (rotate_half_turn(SIX_LOOP), rotate_half_turn(SIX_STEM)),
}

DIGIT_NAMES = {"0": "cero", "1": "uno", "2": "dos", "3": "tres", "4": "cuatro",
               "5": "cinco", "6": "seis", "7": "siete", "8": "ocho", "9": "nueve"}

# The v3 "1" in its own millimetres, shifted so its outline starts at x = 0: stem, flag and foot.
ONE_STEM: Stroke = ((25.0, 8.0), (25.0, 62.0))  # centreline, where the magnets go
ONE_STEM_BOX: Outline = ((17.0, 0.0), (33.0, 0.0), (33.0, 70.0), (17.0, 70.0))
ONE_FLAG: Outline = ((33.0, 70.0), (17.0, 70.0), (0.0, 59.0), (0.0, 48.0), (17.0, 56.0))
ONE_FOOT: Outline = ((5.0, 0.0), (45.0, 0.0), (45.0, 11.0), (5.0, 11.0))
ONE = Glyph(DIGIT_NAMES["1"], "1", (ONE_STEM,), (ONE_STEM_BOX, ONE_FLAG, ONE_FOOT), False)

HORIZONTAL_BAR: Stroke = ((-SYMBOL_ARM, 0.0), (SYMBOL_ARM, 0.0))
VERTICAL_BAR: Stroke = ((0.0, -SYMBOL_ARM), (0.0, SYMBOL_ARM))
DIAGONAL = SYMBOL_ARM / 2 ** 0.5  # the x arms have the same length as the + arms

SYMBOLS = (
    Glyph("mas", "+", (HORIZONTAL_BAR, VERTICAL_BAR), (), True),
    Glyph("menos", "−", (HORIZONTAL_BAR,), (), True),
    Glyph("por", "×", (((-DIAGONAL, -DIAGONAL), (DIAGONAL, DIAGONAL)),
                       ((-DIAGONAL, DIAGONAL), (DIAGONAL, -DIAGONAL))), (), True),
    Glyph("entre", "÷", (HORIZONTAL_BAR, ((0.0, DIVIDE_DOT_OFFSET),), ((0.0, -DIVIDE_DOT_OFFSET),)), (), True),
    Glyph("igual", "=", (((-SYMBOL_ARM, EQUALS_HALF_GAP), (SYMBOL_ARM, EQUALS_HALF_GAP)),
                         ((-SYMBOL_ARM, -EQUALS_HALF_GAP), (SYMBOL_ARM, -EQUALS_HALF_GAP))), (), True),
)

DIGITS = tuple(ONE if d == "1" else Glyph(DIGIT_NAMES[d], d, tuple(to_mm(s) for s in DIGIT_STROKES[d]), (), False)
               for d in sorted(DIGIT_NAMES))

GLYPHS = DIGITS + SYMBOLS
