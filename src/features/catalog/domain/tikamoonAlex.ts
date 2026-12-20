// Tikamoon «Alex» range, solid mindi wood. Overall sizes come from the maker's technical data sheet
// (TDS_LOT-AN1M-AN2M); member and front positions were measured on its front elevations (drawn to scale,
// ±4 mm from the stroke width) and rounded to a consistent joinery.
import type { Composition, Front, MmCircle, MmRect, MmSegment, ModuleSpec } from "./types";

/** Shared by both pieces: a 1200 mm wide carcass with 24 mm sides, split in two halves by a 22 mm central post. */
const CARCASS = { width: 1200, depth: 410, sideWidth: 24, postLeft: 589, postRight: 611, frontInset: 16 } as const;

/** Each half holds two fronts meeting halfway across its opening. */
const HALF_MEETING_X = (CARCASS.sideWidth + CARCASS.postLeft) / 2;

/** AN1M sideboard: four drawers over four raised-panel doors, on legs. Heights from the top, in mm. */
const AN1M_MM = {
  height: 850,
  topBoard: 23,
  drawerTop: 29,
  drawerBottom: 140,
  drawerSideGap: 6,
  railTop: 146,
  railBottom: 168,
  doorTop: 186,
  doorBottom: 707,
  baseRailTop: 725,
  baseRailBottom: 746,
  drawerInsets: [0, 11, 23],
  doorInsets: [0, 16, 46],
  drawerKnobRadius: 5,
  doorKnobRadius: 4,
  /** Door knobs sit either side of the joint between a pair of doors. */
  doorKnobOffset: 8.5,
} as const;

/** AN2M display cabinet: four glazed doors, no legs. Heights from the top, in mm. */
const AN2M_MM = {
  height: 600,
  topBoard: 21,
  topMoulding: 27.5,
  doorTop: 42,
  doorBottom: 559,
  baseRailTop: 576,
  baseMoulding: 593,
  glassInsets: [0, 14, 29],
  knobRadius: 4,
  /** Only the two middle doors have knobs, beside the central post, at mid-height. */
  knobGapFromPost: 10,
  knobHeight: 300,
} as const;

const mirrorX = (x: number): number => CARCASS.width - x;
const mirrorRect = (r: MmRect): MmRect => ({ left: mirrorX(r.right), top: r.top, right: mirrorX(r.left), bottom: r.bottom });
const mirrorCircle = (c: MmCircle): MmCircle => ({ ...c, x: mirrorX(c.x) });
/** The left half as given plus its mirror image: both pieces are symmetric about the central post. */
const bothHalves = <T,>(left: ReadonlyArray<T>, mirror: (item: T) => T): ReadonlyArray<T> => [...left, ...left.map(mirror)];

/** The two front openings of the left half, from the side to the joint and from the joint to the post. */
const leftBays = [
  { left: CARCASS.sideWidth, right: HALF_MEETING_X },
  { left: HALF_MEETING_X, right: CARCASS.postLeft },
] as const;

const sides = (top: number, bottom: number): ReadonlyArray<MmRect> => [
  { left: 0, top, right: CARCASS.sideWidth, bottom },
  { left: CARCASS.width - CARCASS.sideWidth, top, right: CARCASS.width, bottom },
];

const post = (top: number, bottom: number): MmRect => ({ left: CARCASS.postLeft, top, right: CARCASS.postRight, bottom });

/** A rail across both halves, interrupted by the central post. */
const rail = (top: number, bottom: number): ReadonlyArray<MmRect> =>
  bothHalves([{ left: CARCASS.sideWidth, top, right: CARCASS.postLeft, bottom }], mirrorRect);

const across = (y: number): MmSegment => ({ x1: CARCASS.sideWidth, y1: y, x2: CARCASS.width - CARCASS.sideWidth, y2: y });

const doorsIn = (top: number, bottom: number, insets: ReadonlyArray<number>, bevel: boolean): ReadonlyArray<Front> =>
  bothHalves(
    leftBays.map((bay) => ({ rect: { left: bay.left + CARCASS.frontInset, top, right: bay.right - CARCASS.frontInset, bottom }, insets, bevel })),
    (f) => ({ ...f, rect: mirrorRect(f.rect) }),
  );

export const AN1M: ModuleSpec = {
  id: "AN1M",
  name: "Aparador Alex AN1M",
  width: CARCASS.width,
  height: AN1M_MM.height,
  depth: CARCASS.depth,
  members: [
    { left: 0, top: 0, right: CARCASS.width, bottom: AN1M_MM.topBoard },
    // Sides and central post run down to the floor as legs.
    ...sides(AN1M_MM.topBoard, AN1M_MM.height),
    post(AN1M_MM.topBoard, AN1M_MM.height),
    ...rail(AN1M_MM.railTop, AN1M_MM.railBottom),
    ...rail(AN1M_MM.baseRailTop, AN1M_MM.baseRailBottom),
  ],
  lines: [],
  fronts: [
    ...bothHalves(
      leftBays.map((bay) => ({
        rect: { left: bay.left + AN1M_MM.drawerSideGap, top: AN1M_MM.drawerTop, right: bay.right - AN1M_MM.drawerSideGap, bottom: AN1M_MM.drawerBottom },
        insets: AN1M_MM.drawerInsets,
        bevel: false,
      })),
      (f: Front): Front => ({ ...f, rect: mirrorRect(f.rect) }),
    ),
    ...doorsIn(AN1M_MM.doorTop, AN1M_MM.doorBottom, AN1M_MM.doorInsets, true),
  ],
  knobs: [
    ...bothHalves(
      leftBays.map((bay) => ({ x: (bay.left + bay.right) / 2, y: (AN1M_MM.drawerTop + AN1M_MM.drawerBottom) / 2, radius: AN1M_MM.drawerKnobRadius })),
      mirrorCircle,
    ),
    ...bothHalves(
      [-1, 1].map((side) => ({ x: HALF_MEETING_X + side * AN1M_MM.doorKnobOffset, y: (AN1M_MM.doorTop + AN1M_MM.doorBottom) / 2, radius: AN1M_MM.doorKnobRadius })),
      mirrorCircle,
    ),
  ],
};

export const AN2M: ModuleSpec = {
  id: "AN2M",
  name: "Vitrina Alex AN2M",
  width: CARCASS.width,
  height: AN2M_MM.height,
  depth: CARCASS.depth,
  members: [
    { left: 0, top: 0, right: CARCASS.width, bottom: AN2M_MM.topBoard },
    ...sides(AN2M_MM.topBoard, AN2M_MM.height),
    post(AN2M_MM.topBoard, AN2M_MM.baseRailTop),
    ...rail(AN2M_MM.baseRailTop, AN2M_MM.height),
  ],
  lines: [across(AN2M_MM.topMoulding), across(AN2M_MM.baseMoulding)],
  fronts: doorsIn(AN2M_MM.doorTop, AN2M_MM.doorBottom, AN2M_MM.glassInsets, false),
  knobs: bothHalves([{ x: CARCASS.postLeft - AN2M_MM.knobGapFromPost, y: AN2M_MM.knobHeight, radius: AN2M_MM.knobRadius }], mirrorCircle),
};

/** The wall in the owner's dining room: two columns, each a sideboard with two display cabinets stacked on it. */
export const ALEX_WALL: Composition = {
  name: "Tikamoon Alex · 2 × (AN1M + 2 AN2M)",
  columns: [
    [AN1M, AN2M, AN2M],
    [AN1M, AN2M, AN2M],
  ],
};
