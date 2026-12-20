import { WEEK_NUMBERS } from "./constants";
import type { RecipeId } from "./recipes";
import type { MenuDay, WeekNumber } from "./types";

export type Meal = "lunch" | "dinner";

export const MEALS: ReadonlyArray<Meal> = ["lunch", "dinner"];

export type RecipeUse = Readonly<{ day: string; meal: Meal; theme: string; weeks: ReadonlyArray<WeekNumber> }>;

/** Where a recipe appears in the rotation: day, meal and the weeks it is cooked. */
export const recipeUses = (menu: ReadonlyArray<MenuDay>, recipe: RecipeId): ReadonlyArray<RecipeUse> =>
  menu.flatMap((day) =>
    MEALS.map((meal) => ({ day: day.name, meal, theme: day[meal].theme, weeks: WEEK_NUMBERS.filter((w) => day[meal].weeks[w] === recipe) })),
  ).filter((use) => use.weeks.length > 0);
