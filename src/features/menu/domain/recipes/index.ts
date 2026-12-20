import type { Recipe } from "../types";
import { FRIDAY_RECIPES } from "./friday";
import { MONDAY_RECIPES } from "./monday";
import { SATURDAY_RECIPES } from "./saturday";
import { SUNDAY_RECIPES } from "./sunday";
import { THURSDAY_RECIPES } from "./thursday";
import { TUESDAY_RECIPES } from "./tuesday";
import { WEDNESDAY_RECIPES } from "./wednesday";

/** Every recipe of the menu, by id. */
export const RECIPES = {
  ...MONDAY_RECIPES,
  ...TUESDAY_RECIPES,
  ...WEDNESDAY_RECIPES,
  ...THURSDAY_RECIPES,
  ...FRIDAY_RECIPES,
  ...SATURDAY_RECIPES,
  ...SUNDAY_RECIPES,
} as const satisfies Record<string, Recipe>;

export type RecipeId = keyof typeof RECIPES;
