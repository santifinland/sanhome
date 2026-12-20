import type { ProductId } from "../products";
import type { Ingredient } from "../types";

const NO_NOTE = "";

/** Shorthand for one ingredient line of a recipe. */
export const item = (product: ProductId, quantity: number, note: string = NO_NOTE): Ingredient => ({ product, quantity, note });
