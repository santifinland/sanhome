import type { Recipe } from "../types";
import { item } from "./item";

/** Jueves. Comida: guisantes o coles + patata + jamón + huevo. Cena: carne, pollo o pavo + verdura. */
export const THURSDAY_RECIPES = {
  peasWithHam: {
    title: "Guisantes con jamón, patata y huevo",
    minutes: 30,
    ingredients: [
      item("peas", 500),
      item("potato", 260, "en dados"),
      item("hamCubes", 75),
      item("onion", 1, "picada"),
      item("eggs", 2),
    ],
    pantry: ["oliveOil", "salt", "garlic"],
    steps: [
      "Cuece la patata en agua con sal 10 min. Añade los guisantes y cuece 5 min más; escurre.",
      "Sofríe la cebolla y el ajo 6 min y añade el jamón 1 min.",
      "Incorpora la patata y los guisantes y saltea 2 min.",
      "Sirve con un huevo a la plancha o escalfado encima.",
    ],
  },
  brusselsSproutsWithHam: {
    title: "Coles de Bruselas con jamón, patata y huevo",
    minutes: 30,
    ingredients: [item("brusselsSprouts", 500), item("potato", 260, "en dados"), item("hamCubes", 75), item("eggs", 2)],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic"],
    steps: [
      "Cuece las coles 8 min y la patata 12 min en agua con sal. Escurre y parte las coles por la mitad.",
      "Dora ajo laminado y el jamón en aceite.",
      "Saltea las coles por el corte hasta que se tuesten y añade la patata.",
      "Sirve con un huevo frito o a la plancha.",
    ],
  },
  broadBeansWithHam: {
    title: "Habas con jamón, patata y huevo",
    minutes: 30,
    ingredients: [
      item("broadBeans", 400),
      item("onion", 1, "picada"),
      item("potato", 260, "en dados"),
      item("hamCubes", 75),
      item("eggs", 2),
    ],
    pantry: ["oliveOil", "salt", "garlic", "whiteWine"],
    steps: [
      "Dora la patata a fuego medio en poco aceite (o al horno). Reserva.",
      "Pocha la cebolla y el ajo 8 min y añade el jamón y las habas.",
      "Riega con el vino y medio vaso de agua y cuece 10 min.",
      "Mezcla con la patata y sirve con un huevo roto por encima.",
    ],
  },
  artichokesWithHam: {
    title: "Alcachofas con jamón, patata y huevo",
    minutes: 35,
    ingredients: [
      item("artichokeHearts", 400),
      item("onion", 1, "picada"),
      item("potato", 260, "en dados"),
      item("hamCubes", 75),
      item("eggs", 2),
    ],
    pantry: ["oliveOil", "salt", "garlic", "parsley", "whiteWine"],
    steps: [
      "Cuece la patata en agua con sal 12 min y escurre.",
      "Sofríe la cebolla y el ajo, añade las alcachofas y dóralas 5 min.",
      "Añade el jamón y el vino y deja reducir 3 min.",
      "Incorpora la patata, espolvorea perejil y sirve con un huevo escalfado.",
    ],
  },
  grilledChickenFillet: {
    title: "Filete de pollo a la plancha con verduras",
    minutes: 20,
    ingredients: [
      item("chickenBreast", 400),
      item("zucchini", 1, "en rodajas"),
      item("redPepper", 1, "en tiras"),
      item("lemon", 1),
    ],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic", "oregano"],
    steps: [
      "Marina los filetes 10 min con aceite, ajo, orégano, limón, sal y pimienta.",
      "Haz las verduras a la plancha con aceite y sal.",
      "Haz el pollo a la plancha 3 min por lado.",
    ],
  },
  turkeyWithMushrooms: {
    title: "Solomillo de pavo con champiñones y zanahoria",
    minutes: 30,
    ingredients: [
      item("turkeyTenderloin", 450, "en medallones"),
      item("mushrooms", 250),
      item("carrot", 150, "en rodajas finas"),
      item("onion", 1, "en juliana"),
    ],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic", "rosemary", "whiteWine"],
    steps: [
      "Salpimienta los medallones y dóralos 2 min por lado. Reserva.",
      "Saltea la cebolla y la zanahoria 8 min y añade el champiñón y el ajo 5 min.",
      "Riega con el vino, añade romero y vuelve a meter el pavo 4 min para que termine de hacerse.",
    ],
  },
  chickenWrap: {
    title: "Wrap de pollo con pimiento y champiñones",
    minutes: 25,
    ingredients: [
      item("chickenBreast", 150, "en tiras (cantidad de la nota del menú)"),
      item("redPepper", 1, "≈ 150 g, en tiras"),
      item("mushrooms", 300, "laminado"),
      item("wheatTortillas", 4),
      item("saladMix", 1, "un puñado"),
    ],
    pantry: ["oliveOil", "salt", "cumin", "paprika"],
    steps: [
      "Saltea el pimiento 5 min a fuego fuerte; añade el champiñón y cocina hasta que suelte el agua y se dore.",
      "Añade el pollo con comino, pimentón y sal y saltea 5 min.",
      "Calienta las tortillas en una sartén seca.",
      "Rellena con la mezcla y unas hojas de ensalada y enrolla.",
    ],
  },
  turkeySkewers: {
    title: "Brochetas de pavo con verduras",
    minutes: 30,
    ingredients: [
      item("turkeyTenderloin", 400, "en dados"),
      item("redPepper", 1, "en cuadrados"),
      item("zucchini", 1, "en rodajas gruesas"),
      item("onion", 1, "en gajos"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "paprika", "skewers"],
    steps: [
      "Marina el pavo 15 min con aceite, ajo, pimentón y sal.",
      "Monta las brochetas alternando pavo y verduras.",
      "Hazlas a la plancha o al horno a 220 °C 12–15 min, girándolas.",
    ],
  },
} as const satisfies Record<string, Recipe>;
