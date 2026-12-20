"""Turn a glyph into printable meshes with two enclosed magnet pockets.

Digits: one solid blue body. Symbols: a black base with the whole silhouette and, on top, a blue rim
that covers only the frame around the symbol, so black and blue never share a layer (one filament
change per plate). Each pocket is a closed cavity: the print pauses at the layer that closes it."""

from dataclasses import dataclass
from itertools import combinations
from math import ceil, dist

import trimesh
from shapely.geometry import LinearRing, LineString, Point, Polygon, box
from shapely.geometry.base import BaseGeometry
from shapely.ops import unary_union

from magnetic.constants import (BLACK_TAG, BLUE_TAG, BRIDGE_RADIUS, CANDIDATE_STEP, CAP_RESOLUTION, CORNER_RADIUS, DIGIT_HEIGHT, FLOOR, LAYER_HEIGHT,
                                LID, MAGNET_DIAMETER, MAGNET_HEIGHT, MAGNETS_PER_PIECE, MIN_WALL,
                                POCKET_DIAMETER_CLEARANCE, POCKET_SECTIONS, POCKET_TOP_CLEARANCE,
                                RIM_HEIGHT, RIM_WIDTH, STROKE)
from magnetic.glyphs import Glyph, Point2, Stroke

LAYER_EPSILON = 1e-6  # tolerance when snapping a height up to the layer grid
LOOP_TOLERANCE = 1e-6  # mm: a stroke whose ends meet is a closed loop


def to_layer(z: float) -> float:
    return round(ceil(z / LAYER_HEIGHT - LAYER_EPSILON) * LAYER_HEIGHT, 3)


POCKET_DIAMETER = MAGNET_DIAMETER + POCKET_DIAMETER_CLEARANCE
POCKET_BOTTOM = FLOOR
POCKET_TOP = to_layer(FLOOR + MAGNET_HEIGHT + POCKET_TOP_CLEARANCE)  # the pause goes before this layer
COLOUR_CHANGE = to_layer(POCKET_TOP + LID)  # symbols: black below, blue rim above
TOTAL_HEIGHT = round(COLOUR_CHANGE + RIM_HEIGHT, 3)
PAUSE_LAYER = round(POCKET_TOP / LAYER_HEIGHT) + 1  # 1-based number of the layer that closes the pocket
MIN_CENTRE_DISTANCE = POCKET_DIAMETER / 2 + MIN_WALL  # a pocket centre must be this far from any edge


@dataclass(frozen=True)
class Part:
    file_name: str
    mesh: trimesh.Trimesh


@dataclass(frozen=True)
class Piece:
    glyph: Glyph
    face: BaseGeometry  # what is seen from the front: the stroked glyph
    silhouette: BaseGeometry  # outline of the whole piece
    magnets: tuple[tuple[float, float], ...]
    parts: tuple[Part, ...]


def is_loop(stroke: Stroke) -> bool:
    return len(stroke) > 2 and dist(stroke[0], stroke[-1]) < LOOP_TOLERANCE


def extend(end: Point2, inner: Point2) -> Point2:
    """Push a free end STROKE/2 further along its direction: a square end, like the foot of the 1."""
    length = dist(end, inner)
    return (end[0] + (end[0] - inner[0]) / length * STROKE / 2, end[1] + (end[1] - inner[1]) / length * STROKE / 2)


def stroke_shape(stroke: Stroke, others: BaseGeometry) -> BaseGeometry:
    """A dot is a square and a closed loop has no ends. An open line gets square ends where it is free and
    flat ends where it joins another stroke, so nothing sticks out of the joint."""
    if len(stroke) == 1:
        return Point(stroke[0]).buffer(STROKE / 2, cap_style="square")
    if is_loop(stroke):
        return LinearRing(stroke).buffer(STROKE / 2, join_style="mitre")
    free = [others.is_empty or others.distance(Point(end)) > STROKE / 2 for end in (stroke[0], stroke[-1])]
    first = extend(stroke[0], stroke[1]) if free[0] else stroke[0]
    last = extend(stroke[-1], stroke[-2]) if free[1] else stroke[-1]
    return LineString((first,) + stroke[1:-1] + (last,)).buffer(STROKE / 2, cap_style="flat", join_style="mitre")


def centreline(stroke: Stroke) -> BaseGeometry:
    return Point(stroke[0]) if len(stroke) == 1 else LineString(stroke)


def strokes_of(glyph: Glyph) -> list[BaseGeometry]:
    return [stroke_shape(s, unary_union([centreline(o) for o in glyph.strokes if o is not s] + [Polygon(p) for p in glyph.polygons]))
            for s in glyph.strokes]


def round_corners(shape: BaseGeometry) -> BaseGeometry:
    """Round every convex and concave corner by CORNER_RADIUS (opening, then closing)."""
    r = CORNER_RADIUS
    return shape.buffer(-r, quad_segs=CAP_RESOLUTION).buffer(2 * r, quad_segs=CAP_RESOLUTION).buffer(-r, quad_segs=CAP_RESOLUTION)


def face_of(glyph: Glyph) -> BaseGeometry:
    """Digits are cut flat at the baseline and at the top, like the foot of the 1."""
    drawn = unary_union(strokes_of(glyph) + [Polygon(p) for p in glyph.polygons])
    x0, _, x1, _ = drawn.bounds
    face = drawn if glyph.is_symbol else drawn.intersection(box(x0, 0, x1, DIGIT_HEIGHT))
    return round_corners(face)


def silhouette_of(glyph: Glyph, face: BaseGeometry) -> BaseGeometry:
    """Digits: the face itself. Symbols: the face grown by the rim width and closed (grown, then shrunk)
    so that separate parts such as the dots of ÷ are joined by blue into a single piece."""
    grow = BRIDGE_RADIUS + RIM_WIDTH
    closed = face.buffer(grow, quad_segs=CAP_RESOLUTION).buffer(-BRIDGE_RADIUS, quad_segs=CAP_RESOLUTION)
    return closed if glyph.is_symbol else face


def candidates(glyph: Glyph) -> list[tuple[float, float]]:
    """Points along every centreline, CANDIDATE_STEP apart, plus the dots."""
    lines = [LineString(s) for s in glyph.strokes if len(s) > 1]
    dots = [s[0] for s in glyph.strokes if len(s) == 1]
    along = [line.interpolate(d * CANDIDATE_STEP) for line in lines
             for d in range(int(line.length / CANDIDATE_STEP) + 1)]
    return [(p.x, p.y) for p in along] + dots


def place_magnets(glyph: Glyph, silhouette: BaseGeometry) -> tuple[tuple[float, float], ...]:
    """The two centreline points farthest apart where a pocket keeps MIN_WALL to every edge (holes
    included): far-apart magnets keep the piece from turning on the fridge."""
    edges = silhouette.boundary
    fit = [p for p in candidates(glyph) if edges.distance(Point(p)) >= MIN_CENTRE_DISTANCE]
    pair = max(combinations(fit, MAGNETS_PER_PIECE), key=lambda ab: dist(*ab))
    return tuple(sorted(pair))


def extrude(shape: BaseGeometry, z0: float, z1: float) -> trimesh.Trimesh:
    polygons = getattr(shape, "geoms", [shape])
    meshes = [trimesh.creation.extrude_polygon(p, z1 - z0) for p in polygons]
    mesh = trimesh.util.concatenate(meshes)
    mesh.apply_translation([0, 0, z0])
    return mesh


def pockets(centres: tuple[tuple[float, float], ...]) -> trimesh.Trimesh:
    height = POCKET_TOP - POCKET_BOTTOM
    cylinders = []
    for x, y in centres:
        c = trimesh.creation.cylinder(radius=POCKET_DIAMETER / 2, height=height, sections=POCKET_SECTIONS)
        c.apply_translation([x, y, POCKET_BOTTOM + height / 2])
        cylinders.append(c)
    return trimesh.boolean.union(cylinders)


def build(glyph: Glyph) -> Piece:
    face = face_of(glyph)
    silhouette = silhouette_of(glyph, face)
    magnets = place_magnets(glyph, silhouette)
    cavities = pockets(magnets)
    if glyph.is_symbol:
        parts = (Part(f"{glyph.name}_base_{BLACK_TAG}.stl", extrude(silhouette, 0, COLOUR_CHANGE).difference(cavities)),
                 Part(f"{glyph.name}_ribete_{BLUE_TAG}.stl", extrude(silhouette.difference(face), COLOUR_CHANGE, TOTAL_HEIGHT)))
    else:
        parts = (Part(f"{glyph.name}_{BLUE_TAG}.stl", extrude(face, 0, TOTAL_HEIGHT).difference(cavities)),)
    return Piece(glyph, face, silhouette, magnets, parts)


def min_wall(piece: Piece) -> float:
    return min(piece.silhouette.boundary.distance(Point(m)) for m in piece.magnets) - POCKET_DIAMETER / 2


def magnet_spread(piece: Piece) -> float:
    return dist(*piece.magnets)
