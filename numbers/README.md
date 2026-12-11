# Magnetic numbers

3D-printed magnetic pieces for the fridge: digits 0–9 and the symbols + − × ÷ =, for a child to play with
basic maths.

Origin: claude.ai conversation "Números magnéticos para mi hijo"
(https://claude.ai/share/0d332323-ca47-45c6-adfc-12aa7c6e8a6c), which produced v1–v3 (hand-drawn 1, +
and =). v4 redraws every piece with one homogeneous criterion.

## Pieces

Real proportions; dashed circles are the hidden magnets. One SVG per piece in `svg/`.

<img src="svg/cero.svg" height="110" alt="cero"> <img src="svg/uno.svg" height="110" alt="uno"> <img src="svg/dos.svg" height="110" alt="dos"> <img src="svg/tres.svg" height="110" alt="tres"> <img src="svg/cuatro.svg" height="110" alt="cuatro">

<img src="svg/cinco.svg" height="110" alt="cinco"> <img src="svg/seis.svg" height="110" alt="seis"> <img src="svg/siete.svg" height="110" alt="siete"> <img src="svg/ocho.svg" height="110" alt="ocho"> <img src="svg/nueve.svg" height="110" alt="nueve">

<img src="svg/mas.svg" height="110" alt="mas"> <img src="svg/menos.svg" height="110" alt="menos"> <img src="svg/por.svg" height="110" alt="por"> <img src="svg/entre.svg" height="110" alt="entre"> <img src="svg/igual.svg" height="110" alt="igual">

## Design (v4: single stroke)

- **Reference: the v3 1** (printed and approved): 70 mm tall, 16 mm stem, square ends, every corner
  rounded 2 mm. It is kept exactly as printed.
- **One stroke for everything.** Every other piece is a centreline (lines and arcs) thickened to the same
  16 mm: free ends are square, ends that meet another stroke are cut flat so nothing sticks out of the
  joint, and every corner is rounded 2 mm. Digits are drawn in a shared box, 70 mm tall and about 46 mm wide
  (the 2, 3 and 4 a little wider), and cut flat at the baseline and the top like the foot of the 1. Symbols
  use the same stroke and 56 mm bars.
- **Colour.** Digits are solid blue. Symbols are black, recessed 1.2 mm inside a 3.5 mm blue rim that follows
  their shape; separate parts (the dots of ÷, the bars of =) are joined by the rim into one piece. Black and
  blue never share a layer: one automatic filament change per plate, at 3.4 mm.
- **Magnets.** Two 10 × 1.5 mm neodymium discs per piece, enclosed so a child cannot pull them out. They are
  placed automatically: the two centreline points farthest apart where the pocket keeps at least 2.5 mm of
  wall to every edge, holes included. Far-apart magnets keep the piece from turning.
- **Layers.** 0.6 mm floor under the magnet, pocket 0.6–2.4 mm (10.3 mm wide), 1 mm lid, 1.2 mm top: 4.6 mm
  in total. The print pauses at layer 13 (2.60 mm on the Bambu slider) to drop the magnets in.

## Files

- `generate.py`: writes `stl/` and `vista_previa.png` and prints sizes, magnet spacing, minimum walls and
  the pause height. `pip install -r requirements.txt && python generate.py`.
- `magnetic/constants.py`: every dimension (magnet, stroke, sizes, layers).
- `magnetic/glyphs.py`: the centrelines of every piece.
- `magnetic/solids.py`: stroke → outline → meshes with pockets; magnet placement.
- `magnetic/preview.py`: the preview sheet.
- `magnetic/svg.py`: one SVG per piece (`svg/`).
- `tests/`: watertight parts, two closed pockets of the magnet's size, wall ≥ 2.5 mm, shared digit height.
  Run `python -m pytest`.
- `GUION_impresion.md`: step-by-step script for the print session (plates, pause, what to do in it).

## Printing

Toys go to the toy printer: P1S `thorpedo-p1s`, PLA Pure (AMS slot 1 blue, slot 2 black), 0.2 mm layers.
See `GUION_impresion.md`.

## Printed

- 2026-12-11: the v3 1 on the P1S in PLA Pure blue, pause at layer 13. Worked well; v4 keeps its outline.
- 2026-12-11: the v3 8 (46 × 70 mm, two rings) on the P1S, same settings. Printed fine; v4 redraws it.
