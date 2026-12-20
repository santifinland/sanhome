import type { RecipeId } from "../domain/recipes";
import { RECIPES } from "../domain/recipes";
import { MEALS } from "../domain/recipeUses";
import type { MenuDay, WeekNumber } from "../domain/types";
import styles from "./MenuTool.module.css";
import { MEAL_LABELS, TEXTS } from "./texts";

type Props = Readonly<{ menu: ReadonlyArray<MenuDay>; week: WeekNumber; onOpen: (recipe: RecipeId) => void }>;

/** The week as a grid: a row per day, lunch and dinner side by side, each dish under its theme. */
export function WeekPlan({ menu, week, onOpen }: Props) {
  return (
    <table className={styles.plan}>
      <thead>
        <tr>
          <th scope="col">{TEXTS.dayHeading}</th>
          {MEALS.map((meal) => (
            <th key={meal} scope="col">
              {MEAL_LABELS[meal]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {menu.map((day) => (
          <tr key={day.name}>
            <th scope="row">{day.name}</th>
            {MEALS.map((meal) => {
              const slot = day[meal];
              const recipe = slot.weeks[week];
              return (
                <td key={meal}>
                  <span className={styles.theme}>{slot.theme}</span>
                  <button type="button" className={styles.dish} onClick={() => onOpen(recipe)}>
                    {RECIPES[recipe].title}
                  </button>
                  {slot.proposed.includes(week) && (
                    <span className={styles.proposed} title={TEXTS.proposedHint}>
                      {TEXTS.proposed}
                    </span>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
