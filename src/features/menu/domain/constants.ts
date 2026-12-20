import type { Section, WeekNumber } from "./types";

/** Every recipe is written for this many people. */
export const SERVINGS = 2;

export const WEEK_NUMBERS: ReadonlyArray<WeekNumber> = [1, 2, 3, 4];

export const SECTION_ORDER: ReadonlyArray<Section> = ["produce", "meat", "fish", "frozen", "chilled", "tins", "dryGoods"];
