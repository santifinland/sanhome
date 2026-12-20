import { SECTION_ORDER } from "./constants";
import type { PantryItem } from "./pantry";
import { PRODUCTS, type ProductId } from "./products";
import { RECIPES, type RecipeId } from "./recipes";
import type { MenuDay, ShoppingSection, WeekNumber } from "./types";

/** The dishes of one week, lunch then dinner for each day. */
export const weekRecipes = (menu: ReadonlyArray<MenuDay>, week: WeekNumber): ReadonlyArray<RecipeId> =>
  menu.flatMap((day) => [day.lunch.weeks[week], day.dinner.weeks[week]]);

/** Packs to buy to cover `needed`: whole packs, rounded up. */
export const packsFor = (product: ProductId, needed: number): number => Math.ceil(needed / PRODUCTS[product].packQuantity);

/** Sum every ingredient of the given recipes by product and group the lines by Mercadona aisle. */
export const shoppingList = (recipes: ReadonlyArray<RecipeId>): ReadonlyArray<ShoppingSection> => {
  const needed = new Map<ProductId, number>();
  for (const { product, quantity } of recipes.flatMap((id) => RECIPES[id].ingredients)) {
    needed.set(product, (needed.get(product) ?? 0) + quantity);
  }
  const lines = [...needed].map(([product, total]) => ({ product, needed: total, packs: packsFor(product, total) }));
  return SECTION_ORDER.map((section) => ({
    section,
    lines: lines
      .filter((line) => PRODUCTS[line.product].section === section)
      .sort((a, b) => PRODUCTS[a.product].name.localeCompare(PRODUCTS[b.product].name)),
  })).filter((s) => s.lines.length > 0);
};

/** Pantry staples the given recipes rely on, without repeats. */
export const pantryItems = (recipes: ReadonlyArray<RecipeId>): ReadonlyArray<PantryItem> => [
  ...new Set(recipes.flatMap((id) => RECIPES[id].pantry)),
];
