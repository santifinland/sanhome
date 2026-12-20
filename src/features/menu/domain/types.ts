import type { PantryItem } from "./pantry";
import type { ProductId } from "./products";
import type { RecipeId } from "./recipes";

/** Mercadona aisles, in the order the shopping list walks them. */
export type Section = "produce" | "meat" | "fish" | "frozen" | "chilled" | "tins" | "dryGoods";

/** How a product is counted: grams, loose pieces, tins or jars. */
export type Unit = "g" | "piece" | "tin" | "jar";

/** A product as sold at Mercadona: one pack holds `packQuantity` of `unit`. */
export type Product = Readonly<{ name: string; section: Section; packQuantity: number; unit: Unit; packLabel: string }>;

export type Ingredient = Readonly<{ product: ProductId; quantity: number; note: string }>;

/** A dish for `SERVINGS` people. Pantry staples are listed apart: they are not bought every week. */
export type Recipe = Readonly<{
  title: string;
  minutes: number;
  ingredients: ReadonlyArray<Ingredient>;
  pantry: ReadonlyArray<PantryItem>;
  steps: ReadonlyArray<string>;
}>;

export type WeekNumber = 1 | 2 | 3 | 4;

/** One meal of a day: its fixed theme and the dish chosen for each week of the rotation (S1–S4). */
export type MealSlot = Readonly<{
  theme: string;
  weeks: Readonly<Record<WeekNumber, RecipeId>>;
  /** Weeks left blank on the handwritten sheet and filled with a proposal of the same theme. */
  proposed: ReadonlyArray<WeekNumber>;
}>;

export type MenuDay = Readonly<{ name: string; lunch: MealSlot; dinner: MealSlot }>;

export type ShoppingLine = Readonly<{ product: ProductId; needed: number; packs: number }>;

export type ShoppingSection = Readonly<{ section: Section; lines: ReadonlyArray<ShoppingLine> }>;
