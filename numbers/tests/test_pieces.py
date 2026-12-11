"""Every piece must print as designed: watertight parts, two closed pockets of the magnet's size, enough
wall around them, and the same height for every digit."""

from math import pi

import pytest

from magnetic.constants import DIGIT_HEIGHT, MAGNETS_PER_PIECE, MIN_WALL
from magnetic.glyphs import DIGITS, GLYPHS
from magnetic.solids import POCKET_BOTTOM, POCKET_DIAMETER, POCKET_TOP, build, min_wall

POCKET_VOLUME = pi * (POCKET_DIAMETER / 2) ** 2 * (POCKET_TOP - POCKET_BOTTOM)
POCKET_VOLUME_TOLERANCE = 0.01  # the pocket is a 96-sided prism, slightly smaller than the cylinder
SIZE_TOLERANCE = 0.5  # mm
SHELLS_PER_PIECE = 1 + MAGNETS_PER_PIECE  # the outer skin plus one closed cavity per magnet

PIECES = {g.name: build(g) for g in GLYPHS}


@pytest.mark.parametrize("name", PIECES)
def test_parts_are_watertight(name: str) -> None:
    assert all(part.mesh.is_watertight for part in PIECES[name].parts)


@pytest.mark.parametrize("name", PIECES)
def test_two_closed_pockets_of_magnet_size(name: str) -> None:
    body = PIECES[name].parts[0].mesh
    shells = body.split(only_watertight=False)
    cavities = sorted(shell.volume for shell in shells)[:MAGNETS_PER_PIECE]
    assert len(shells) == SHELLS_PER_PIECE
    assert all(-v == pytest.approx(POCKET_VOLUME, rel=POCKET_VOLUME_TOLERANCE) for v in cavities)


@pytest.mark.parametrize("name", PIECES)
def test_wall_around_magnets(name: str) -> None:
    assert min_wall(PIECES[name]) >= MIN_WALL


@pytest.mark.parametrize("name", [g.name for g in DIGITS])
def test_digits_share_height(name: str) -> None:
    x0, y0, x1, y1 = PIECES[name].silhouette.bounds
    assert y1 - y0 == pytest.approx(DIGIT_HEIGHT, abs=SIZE_TOLERANCE)
