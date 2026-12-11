# Magnetic numbers

3D-printed magnetic pieces for the fridge: digits 0–9 and the symbols plus, minus and equals,
for a child to play with basic maths.

Origin: claude.ai conversation "Números magnéticos para mi hijo"
(https://claude.ai/share/0d332323-ca47-45c6-adfc-12aa7c6e8a6c). It produced `imanes_v1.zip`,
`imanes_v2.zip` and `imanes_v3.zip` (STL files, a parametric Python script and, in v3, the print-session
script `GUION_impresion.md`, also kept in the claude.ai project "Familia" as `imanes/guion-impresion.md`).

## Current design (v3)

v3 keeps everything below from v2 and puts **two magnets in every piece** (six in total), all at the same
height, so each plate still needs a single pause.

- Total thickness: 4.6 mm per piece.
- Two-colour symbols (plus, equals): black base 0–3.4 mm with the full silhouette; on top, 1.2 mm of
  blue that covers only the frame, so the black symbol sits 1.2 mm recessed inside a blue rim. Black and
  blue never share a layer: one filament change per plate, at 3.4 mm.
- The 1 is solid blue, 45 × 70 mm, printed on its own plate (sharing a plate with the symbols would force
  a colour change on every layer).
- Magnet: neodymium disc, 10 × 1.5 mm (measured). `stl/` is regenerated with `IMAN_H = 1.5`.
- Magnet enclosed inside the piece so a child cannot pull it out and swallow it:
  - 0.6 mm floor under the magnet (`SUELO`; can drop to 0.4 mm if pieces slide).
  - Pocket from 0.6 to 2.4 mm, 0.3 mm diameter clearance, 0.3 mm air gap above the magnet.
  - 1 mm of black above the pocket, then the 1.2 mm blue rim.
  - Positions: plus on the vertical arm at y = ±14 mm; equals on the central band at x = ±16 mm; the 1 on
    the stem axis, ±13 mm from its centroid. Minimum wall next to a magnet: 2.8 mm (the 1).

## Files

- `imanes.py`: parametric generator; writes `stl/` and `vista_previa.png` and prints the pause and
  colour-change heights. Run it with `pip install -r requirements.txt && python imanes.py`.
- `GUION_impresion.md`: step-by-step script for the print session.

## Printing (Bambu Studio, 0.2 mm layers)

- Load `*_base_NEGRO.stl` and `*_ribete_AZUL.stl` together and accept "one object with several parts";
  assign black to the base and blue to the rim. Both files share the same origin.
- Pause at layer 13 (2.6 mm on the slider), right after the last layer where the pocket is still open (2.4 mm). Drop
  the magnets in and resume: the steel bed holds them at the bottom, no glue needed. Do not wait for the
  bed to cool or detach the piece during the pause (the next layer would shift); use plastic tweezers or
  fingers, check nothing sticks out, resume. Cool for about 10 minutes only at the end, to remove the parts.
- Colour change black → blue at 3.4 mm (plus and equals only).
- Toys go to the toy printer in PLA Pure.

## Printed

- 2026-12-11: the 1 on the P1S `thorpedo-p1s`, PLA Pure blue (AMS slot 1), pause at layer 13. Worked well.

## Pending

- Remaining digits (0, 2–9) and the minus sign.
