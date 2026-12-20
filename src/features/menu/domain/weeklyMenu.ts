import type { RecipeId } from "./recipes";
import type { MenuDay } from "./types";

/**
 * The four-week rotation copied from the handwritten sheet: a fixed theme per meal and day, and one dish of
 * that theme for each week (S1–S4). Columns of the sheet are read as Monday to Sunday.
 */
export const WEEKLY_MENU: ReadonlyArray<MenuDay> = [
  {
    name: "Lunes",
    lunch: {
      theme: "Pollo/pavo + verdura + patata",
      weeks: { 1: "ovenChickenThighs", 2: "stewedDrumsticks", 3: "garlicChickenThighs", 4: "lemonRoastDrumsticks" },
      proposed: [],
    },
    dinner: {
      theme: "Carne + verdura (cerdo, carne picada)",
      weeks: { 1: "stuffedEggplant", 2: "stuffedZucchini", 3: "miniBurgers", 4: "marinatedPorkLoin" },
      proposed: [],
    },
  },
  {
    name: "Martes",
    lunch: {
      theme: "Legumbre + verduras",
      weeks: { 1: "chickpeasWithSpinach", 2: "lentilsWithPumpkin", 3: "sauteedWhiteBeans", 4: "stewedBroadBeans" },
      proposed: [],
    },
    dinner: {
      theme: "Pescado + verdura",
      weeks: { 1: "salmonWithBroccoli", 2: "seaBassWithCarrots", 3: "tunaBellyWithPeppers", 4: "grilledCuttlefish" },
      proposed: [],
    },
  },
  {
    name: "Miércoles",
    lunch: {
      theme: "Pescado + verdura",
      weeks: { 1: "seaBassOnVegetables", 2: "hakeInGreenSauce", 3: "salmonWithCauliflower", 4: "swordfishWithPisto" },
      proposed: [],
    },
    dinner: {
      theme: "Huevo + verduras",
      weeks: { 1: "zucchiniOmelette", 2: "leekAndPepperScramble", 3: "tunaStuffedEggs", 4: "bakedEggsWithPisto" },
      proposed: [4],
    },
  },
  {
    name: "Jueves",
    lunch: {
      theme: "Guisantes o coles + patata + jamón + huevo",
      weeks: { 1: "peasWithHam", 2: "brusselsSproutsWithHam", 3: "broadBeansWithHam", 4: "artichokesWithHam" },
      proposed: [],
    },
    dinner: {
      theme: "Carne/pollo/pavo + verdura",
      weeks: { 1: "grilledChickenFillet", 2: "turkeyWithMushrooms", 3: "chickenWrap", 4: "turkeySkewers" },
      proposed: [4],
    },
  },
  {
    name: "Viernes",
    lunch: {
      theme: "Arroz/pasta + verdura (pollo/gambas, ternera, huevo/salmón)",
      weeks: { 1: "pastaWithBroccoli", 2: "riceWithPrawns", 3: "stuffedPeppers", 4: "spaghettiWithSalmon" },
      proposed: [4],
    },
    dinner: {
      theme: "Pizza",
      weeks: { 1: "mushroomTunaPizza", 2: "anchovyCaperPizza", 3: "pearGorgonzolaPizza", 4: "pineappleBaconPizza" },
      proposed: [],
    },
  },
  {
    name: "Sábado",
    lunch: {
      theme: "Legumbre + verdura",
      weeks: { 1: "lentilStew", 2: "whiteBeanStew", 3: "chickpeaPotage", 4: "pintoBeanStew" },
      proposed: [],
    },
    dinner: {
      theme: "Tortilla + verdura",
      weeks: { 1: "potatoOmelette", 2: "potatoOmelette", 3: "potatoOmelette", 4: "potatoOmelette" },
      proposed: [],
    },
  },
  {
    name: "Domingo",
    lunch: {
      theme: "Carne + verdura + patatas",
      weeks: { 1: "roastPorkTenderloin", 2: "beefStew", 3: "porkJardiniere", 4: "meatballs" },
      proposed: [1, 4],
    },
    dinner: {
      theme: "Empanada / empanadillas",
      weeks: { 1: "vegetableEggEmpanada", 2: "tunaEmpanadillas", 3: "tomatoSardineTart", 4: "chickenPepperEmpanada" },
      proposed: [4],
    },
  },
];

/** Tuesday dinner of the fifth week, for months that have one. */
export const FIFTH_WEEK_EXTRA: RecipeId = "stuffedSquid";
