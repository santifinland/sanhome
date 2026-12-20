"""Named values for the magnetic numbers. All lengths in millimetres."""

# --- Print profile -------------------------------------------------------------------------------
LAYER_HEIGHT = 0.2  # mm per layer; the pause and colour-change heights snap to this grid

# --- Magnet (measured: 10 mm diameter x 1.5 mm neodymium disc) -----------------------------------
MAGNET_DIAMETER = 10.0
MAGNET_HEIGHT = 1.5
MAGNETS_PER_PIECE = 2
POCKET_DIAMETER_CLEARANCE = 0.3  # pocket is 10.3 mm wide so the magnet drops in freely
POCKET_TOP_CLEARANCE = 0.2  # minimum air above the magnet so the nozzle never touches it
FLOOR = 0.6  # plastic between the magnet and the fridge (3 layers); thinner = stronger hold
LID = 1.0  # plastic above the pocket before the coloured top layers start
MIN_WALL = 2.5  # minimum side wall between a pocket and any edge of the piece
POCKET_SECTIONS = 96  # facets of the pocket cylinder

# --- Lettering: one stroke for every piece -------------------------------------------------------
# Reference: the v3 "1" (70 mm tall, 16 mm stem, square ends, 2 mm rounded corners), printed and approved.
STROKE = 16.0  # width of every stroke, digits and symbols alike; ends are square (extend STROKE/2)
CORNER_RADIUS = 2.0  # every convex and concave corner is rounded this much
DIGIT_HEIGHT = 70.0  # outer height of every digit
DIGIT_WIDTH = 46.0  # outer width of every digit (the 1 is 45)
CENTERLINE_HEIGHT = DIGIT_HEIGHT - STROKE  # the stroke adds STROKE/2 above and below the centreline
CENTERLINE_WIDTH = DIGIT_WIDTH - STROKE
ARC_SEGMENTS = 96  # points per full turn when sampling arcs
CAP_RESOLUTION = 32  # segments per quarter circle on rounded corners
CANDIDATE_STEP = 1.0  # spacing of candidate magnet positions along a centreline

# --- Symbols -------------------------------------------------------------------------------------
SYMBOL_ARM = 20.0  # centreline half-length of the bars of + - x = and the bar of the division sign
EQUALS_HALF_GAP = 12.5  # centreline distance from the middle to each bar of = (9 mm gap, as in v3)
DIVIDE_DOT_OFFSET = 22.0  # centreline distance from the bar to each dot of the division sign
RIM_WIDTH = 3.5  # blue rim around the black symbol
RIM_HEIGHT = 1.2  # height of the blue rim above the black base (6 layers)
BRIDGE_RADIUS = 6.0  # rim closing: joins symbol parts closer than 2 x this (the dots of ÷, the bars of =)

# --- Colours (file-name tags and preview) --------------------------------------------------------
BLUE_TAG = "AZUL"
BLACK_TAG = "NEGRO"
PREVIEW_BLUE = "#2f7fd8"
PREVIEW_BLACK = "#111111"
PREVIEW_BACKGROUND = "#2b2b2b"
PREVIEW_MAGNET = "#c0c0c0"
PREVIEW_DPI = 110
PREVIEW_COLUMNS = 5
PREVIEW_MARGIN = 6.0

# --- Output --------------------------------------------------------------------------------------
STL_DIR = "stl"
PREVIEW_FILE = "vista_previa.png"
SVG_DIR = "svg"  # one drawing per piece, viewable on GitHub
SVG_MARGIN = 4.0  # mm around each piece in its SVG
