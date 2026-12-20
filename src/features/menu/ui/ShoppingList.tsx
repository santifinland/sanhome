import { useState } from "react";
import { PANTRY } from "../domain/pantry";
import { PRODUCTS, type ProductId } from "../domain/products";
import type { RecipeId } from "../domain/recipes";
import { pantryItems, shoppingList } from "../domain/shoppingList";
import { formatQuantity } from "./formatQuantity";
import styles from "./MenuTool.module.css";
import { SECTION_LABELS, TEXTS } from "./texts";

type Props = Readonly<{ recipes: ReadonlyArray<RecipeId> }>;

/** The week's Mercadona list by aisle, with a tick per product for what is already at home or in the trolley. */
export function ShoppingList({ recipes }: Props) {
  const [ticked, setTicked] = useState<ReadonlySet<ProductId>>(new Set());
  const toggle = (product: ProductId): void =>
    setTicked((prev) => {
      const next = new Set(prev);
      if (!next.delete(product)) next.add(product);
      return next;
    });
  return (
    <aside className={styles.list}>
      <h2>{TEXTS.shoppingHeading}</h2>
      <p className={styles.hint}>{TEXTS.shoppingHint}</p>
      {shoppingList(recipes).map(({ section, lines }) => (
        <section key={section}>
          <h3>{SECTION_LABELS[section]}</h3>
          <ul>
            {lines.map(({ product, needed, packs }) => {
              const { name, unit, packLabel } = PRODUCTS[product];
              return (
                <li key={product}>
                  <label className={ticked.has(product) ? styles.ticked : undefined} aria-label={name}>
                    <input type="checkbox" checked={ticked.has(product)} onChange={() => toggle(product)} />
                    <span>
                      <strong>
                        {packs} × {name}
                      </strong>
                      <small>
                        {packLabel} · {TEXTS.need} {formatQuantity(needed, unit)}
                      </small>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <h3>{TEXTS.pantryHeading}</h3>
      <p className={styles.hint}>{pantryItems(recipes).map((item) => PANTRY[item]).join(", ")}.</p>
    </aside>
  );
}
