import { useState } from "react";
import { WEEK_NUMBERS } from "../domain/constants";
import { RECIPES, type RecipeId } from "../domain/recipes";
import { weekRecipes } from "../domain/shoppingList";
import type { WeekNumber } from "../domain/types";
import { FIFTH_WEEK_EXTRA, WEEKLY_MENU } from "../domain/weeklyMenu";
import styles from "./MenuTool.module.css";
import { RecipeView } from "./RecipeView";
import { ShoppingList } from "./ShoppingList";
import { TEXTS } from "./texts";
import { WeekPlan } from "./WeekPlan";

const FIRST_WEEK: WeekNumber = 1;

/** The weekly menu: pick a week, read its plan and shopping list, open any dish for its recipe. */
export function MenuTool() {
  const [week, setWeek] = useState<WeekNumber>(FIRST_WEEK);
  const [open, setOpen] = useState<RecipeId | null>(null);
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{TEXTS.title}</h1>
      <p className={styles.subtitle}>{TEXTS.subtitle}</p>
      <fieldset className={styles.weeks}>
        <legend className={styles.srOnly}>{TEXTS.weeksHeading}</legend>
        {WEEK_NUMBERS.map((w) => (
          <button
            key={w}
            type="button"
            aria-pressed={w === week}
            onClick={() => {
              setWeek(w);
              setOpen(null);
            }}
          >
            {TEXTS.weekLabel(w)}
          </button>
        ))}
      </fieldset>
      <div className={styles.layout}>
        <div className={styles.sheet}>
          {open === null ? (
            <>
              <WeekPlan menu={WEEKLY_MENU} week={week} onOpen={setOpen} />
              <p className={styles.hint}>
                {TEXTS.fifthWeek}{" "}
                <button type="button" className={styles.inlineDish} onClick={() => setOpen(FIFTH_WEEK_EXTRA)}>
                  {RECIPES[FIFTH_WEEK_EXTRA].title.toLowerCase()}
                </button>
                .
              </p>
              <details className={styles.notes}>
                <summary>{TEXTS.notesHeading}</summary>
                <ul>
                  {TEXTS.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </details>
            </>
          ) : (
            <RecipeView menu={WEEKLY_MENU} recipe={open} onBack={() => setOpen(null)} />
          )}
        </div>
        <ShoppingList key={week} recipes={weekRecipes(WEEKLY_MENU, week)} />
      </div>
    </main>
  );
}
