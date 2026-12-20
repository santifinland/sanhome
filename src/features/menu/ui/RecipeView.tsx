import { SERVINGS } from "../domain/constants";
import { PANTRY } from "../domain/pantry";
import { PRODUCTS } from "../domain/products";
import { RECIPES, type RecipeId } from "../domain/recipes";
import { recipeUses } from "../domain/recipeUses";
import type { MenuDay } from "../domain/types";
import { formatQuantity } from "./formatQuantity";
import styles from "./MenuTool.module.css";
import { MEAL_LABELS, TEXTS } from "./texts";

type Props = Readonly<{ menu: ReadonlyArray<MenuDay>; recipe: RecipeId; onBack: () => void }>;

/** One recipe: where it sits in the menu, its ingredients with the Mercadona product, and the steps. */
export function RecipeView({ menu, recipe, onBack }: Props) {
  const { title, minutes, ingredients, pantry, steps } = RECIPES[recipe];
  return (
    <article className={styles.recipe}>
      <button type="button" className={styles.back} onClick={onBack}>
        {TEXTS.back}
      </button>
      <h2>{title}</h2>
      <p className={styles.meta}>
        {TEXTS.servings(SERVINGS)} · {TEXTS.minutes(minutes)}
      </p>
      <p className={styles.uses}>
        <strong>{TEXTS.usedIn}:</strong>{" "}
        {recipeUses(menu, recipe)
          .map((use) => `${use.day}, ${MEAL_LABELS[use.meal].toLowerCase()} (${use.weeks.map(TEXTS.weekShort).join(", ")})`)
          .join(" · ")}
      </p>
      <h3>{TEXTS.ingredientsHeading}</h3>
      <table className={styles.ingredients}>
        <thead>
          <tr>
            <th scope="col">{TEXTS.ingredientColumn}</th>
            <th scope="col">{TEXTS.quantityColumn}</th>
            <th scope="col">{TEXTS.formatColumn}</th>
          </tr>
        </thead>
        <tbody>
          {ingredients.map(({ product, quantity, note }) => {
            const { name, unit, packLabel } = PRODUCTS[product];
            return (
              <tr key={product}>
                <td>
                  {name}
                  {note && <small> — {note}</small>}
                </td>
                <td>{formatQuantity(quantity, unit)}</td>
                <td>{packLabel}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={styles.hint}>
        <strong>{TEXTS.pantryLine}</strong> {pantry.map((p) => PANTRY[p]).join(", ")}.
      </p>
      <h3>{TEXTS.stepsHeading}</h3>
      <ol className={styles.steps}>
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </article>
  );
}
