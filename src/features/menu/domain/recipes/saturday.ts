import type { Recipe } from "../types";
import { item } from "./item";

const SOAK = "La noche anterior, pon la legumbre en remojo con abundante agua fría.";

/**
 * Sábado. Comida: legumbre + verdura, en seco: 100 g por persona, que cocida da los 240 g de la nota de la hoja.
 * Cena: tortilla + verdura.
 */
export const SATURDAY_RECIPES = {
  lentilStew: {
    title: "Lentejas estofadas con verduras",
    minutes: 50,
    ingredients: [
      item("driedLentils", 200),
      item("carrot", 150, "en rodajas"),
      item("greenPepper", 1, "picado"),
      item("onion", 1, "picada"),
      item("tomato", 150, "rallado"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "bayLeaf", "paprika"],
    steps: [
      "Lava las lentejas (no necesitan remojo).",
      "Sofríe la cebolla, el pimiento, la zanahoria y el ajo 10 min. Añade el tomate 5 min y el pimentón.",
      "Añade las lentejas, el laurel y agua fría hasta cubrir dos dedos.",
      "Cuece a fuego suave 35–40 min (12 min en olla exprés). Sala al final.",
    ],
  },
  whiteBeanStew: {
    title: "Alubias blancas estofadas con verduras",
    minutes: 120,
    ingredients: [
      item("driedWhiteBeans", 200),
      item("leek", 1, "en rodajas"),
      item("carrot", 150, "en rodajas"),
      item("greenPepper", 1, "picado"),
      item("onion", 1, "picada"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "bayLeaf", "paprika"],
    steps: [
      SOAK,
      "Pon las alubias en agua fría con las verduras, el ajo, el laurel y un chorro de aceite.",
      "Cuece a fuego suave 1 h 30 min (20 min en olla exprés), «asustando» con agua fría 2–3 veces.",
      "Saca parte de las verduras, tritúralas con el pimentón y devuélvelas para espesar. Sala.",
    ],
  },
  chickpeaPotage: {
    title: "Potaje de garbanzos con judías verdes y zanahoria",
    minutes: 120,
    ingredients: [
      item("driedChickpeas", 200),
      item("greenBeans", 200, "en trozos"),
      item("carrot", 100, "en rodajas"),
      item("onion", 1, "picada"),
      item("tomato", 150, "rallado"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "paprika", "cumin", "bayLeaf"],
    steps: [
      SOAK,
      "Mete los garbanzos en agua ya hirviendo con el laurel; cuece 1 h 30 min (20 min en olla exprés).",
      "Haz un sofrito de cebolla, ajo y tomate con el pimentón y el comino.",
      "Añade al potaje el sofrito, la zanahoria y las judías y cuece 20 min más. Sala.",
    ],
  },
  pintoBeanStew: {
    title: "Alubias pintas con verduras",
    minutes: 120,
    ingredients: [
      item("driedPintoBeans", 200),
      item("redPepper", 1, "picado"),
      item("carrot", 100, "en rodajas"),
      item("onion", 1, "picada"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "paprika", "cumin", "bayLeaf"],
    steps: [
      SOAK,
      "Cuece las alubias en agua fría con el laurel y media cebolla 1 h 30 min (25 min en olla exprés).",
      "Sofríe la otra media cebolla, el pimiento, la zanahoria y el ajo 10 min; añade el pimentón y el comino.",
      "Incorpora el sofrito a las alubias y cuece 15 min más. Sala.",
    ],
  },
  potatoOmelette: {
    title: "Tortilla de patatas con ensalada",
    minutes: 45,
    ingredients: [
      item("eggs", 5),
      item("potato", 500, "en láminas finas"),
      item("onion", 1, "en juliana"),
      item("saladMix", 1),
      item("tomato", 200),
    ],
    pantry: ["oliveOil", "salt", "vinegar"],
    steps: [
      "Confita la patata y la cebolla en abundante aceite a fuego medio 20–25 min. Escurre y sala.",
      "Mézclalas con los huevos batidos y deja reposar 5 min.",
      "Cuaja en una sartén con una cucharada de aceite 3 min, da la vuelta y cuaja 2 min más.",
      "Acompaña con la ensalada y el tomate aliñados.",
    ],
  },
} as const satisfies Record<string, Recipe>;
