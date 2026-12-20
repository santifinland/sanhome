import type { Unit } from "../domain/types";
import { LOCALE, UNIT_LABELS } from "./texts";

// 1 kg = 1000 g: weights from a kilo up read better in kilos.
const GRAMS_PER_KG = 1000;
const KG_LABEL = "kg";
const SINGLE = 1;

/** "260 g", "1,5 kg", "2 latas". */
export const formatQuantity = (quantity: number, unit: Unit): string => {
  if (unit === "g" && quantity >= GRAMS_PER_KG) return `${(quantity / GRAMS_PER_KG).toLocaleString(LOCALE)} ${KG_LABEL}`;
  const label = UNIT_LABELS[unit];
  return `${quantity.toLocaleString(LOCALE)} ${quantity === SINGLE ? label.one : label.many}`;
};
