import { describe, expect, it } from "vitest";
import { WEEK_NUMBERS } from "./constants";
import { PRODUCTS } from "./products";
import { RECIPES, type RecipeId } from "./recipes";
import { packsFor, pantryItems, shoppingList, weekRecipes } from "./shoppingList";
import { FIFTH_WEEK_EXTRA, WEEKLY_MENU } from "./weeklyMenu";

const DAYS_IN_WEEK = 7;
const MEALS_PER_DAY = 2;
const EGG_DISHES: ReadonlyArray<RecipeId> = ["zucchiniOmelette", "potatoOmelette"];
const EGGS_IN_EGG_DISHES = 10;
const EGG_PACKS = 1;

describe("weekly menu", () => {
  it("plans lunch and dinner every day of every week", () => {
    for (const week of WEEK_NUMBERS) expect(weekRecipes(WEEKLY_MENU, week)).toHaveLength(DAYS_IN_WEEK * MEALS_PER_DAY);
  });

  it("uses every recipe at least once", () => {
    const used = new Set([...WEEK_NUMBERS.flatMap((week) => weekRecipes(WEEKLY_MENU, week)), FIFTH_WEEK_EXTRA]);
    expect([...used].sort()).toEqual(Object.keys(RECIPES).sort());
  });

  it("gives every recipe ingredients and steps", () => {
    for (const recipe of Object.values(RECIPES)) {
      expect(recipe.ingredients.length).toBeGreaterThan(0);
      expect(recipe.steps.length).toBeGreaterThan(0);
    }
  });
});

describe("shopping list", () => {
  it("adds up the same product across recipes and rounds up to whole packs", () => {
    const eggs = shoppingList(EGG_DISHES)
      .flatMap((s) => s.lines)
      .find((line) => line.product === "eggs");
    expect(eggs).toEqual({ product: "eggs", needed: EGGS_IN_EGG_DISHES, packs: EGG_PACKS });
  });

  it("buys one more pack as soon as the need exceeds a pack", () => {
    const pack = PRODUCTS.mixedMince.packQuantity;
    expect(packsFor("mixedMince", pack)).toBe(1);
    expect(packsFor("mixedMince", pack + 1)).toBe(2);
  });

  it("groups lines under the aisle of their product", () => {
    for (const section of shoppingList(weekRecipes(WEEKLY_MENU, 1))) {
      for (const line of section.lines) expect(PRODUCTS[line.product].section).toBe(section.section);
    }
  });

  it("lists each pantry staple once", () => {
    const items = pantryItems(weekRecipes(WEEKLY_MENU, 1));
    expect(new Set(items).size).toBe(items.length);
  });
});
