import type { Recipe } from "../types";
import { item } from "./item";

/** Miércoles. Comida: pescado + verdura (sin patata: está tachada en la hoja). Cena: huevo + verduras. */
export const WEDNESDAY_RECIPES = {
  seaBassOnVegetables: {
    title: "Lubina al horno sobre cama de verduras",
    minutes: 40,
    ingredients: [
      item("seaBass", 2),
      item("redPepper", 1, "en tiras"),
      item("zucchini", 1, "en rodajas"),
      item("onion", 1, "en juliana"),
      item("tomato", 150, "en rodajas"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "whiteWine"],
    steps: [
      "Hornea la cebolla, el pimiento y el calabacín con aceite y sal a 200 °C 15 min.",
      "Coloca encima el tomate y la lubina salada. Riega con un chorrito de vino.",
      "Hornea 12–15 min y termina con un refrito de ajo.",
    ],
  },
  hakeInGreenSauce: {
    title: "Merluza en salsa verde con guisantes y judías verdes",
    minutes: 30,
    ingredients: [item("hake", 460, "descongelada"), item("peas", 150), item("greenBeans", 350, "en trozos")],
    pantry: ["oliveOil", "salt", "garlic", "parsley", "whiteWine", "flour"],
    steps: [
      "Cuece las judías verdes 8 min en agua con sal. Reserva el agua.",
      "Dora 3 dientes de ajo picados en aceite, añade 1 cucharada de harina y remueve 1 min.",
      "Añade medio vaso de vino y un vaso del agua de cocción, removiendo hasta que espese.",
      "Mete la merluza salada y los guisantes; cuece 6–8 min moviendo la cazuela.",
      "Añade las judías y mucho perejil picado.",
    ],
  },
  salmonWithCauliflower: {
    title: "Salmón con coliflor asada",
    minutes: 35,
    ingredients: [item("salmon", 460), item("cauliflower", 1, "media pieza en ramilletes (≈ 500 g)")],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic", "paprika", "cumin"],
    steps: [
      "Mezcla la coliflor con aceite, sal, pimentón, comino y ajo picado.",
      "Ásala a 210 °C 25 min, moviéndola a mitad.",
      "Hornea el salmón los últimos 10–12 min en la misma bandeja.",
      "Guarda la otra media coliflor para una crema o una guarnición.",
    ],
  },
  swordfishWithPisto: {
    title: "Emperador a la plancha con pisto",
    minutes: 40,
    ingredients: [
      item("swordfish", 460, "descongelado"),
      item("zucchini", 1, "en dados"),
      item("redPepper", 1, "en dados"),
      item("greenPepper", 1, "en dados"),
      item("onion", 1, "en dados"),
      item("crushedTomato", 200),
    ],
    pantry: ["oliveOil", "salt", "garlic", "sugar"],
    steps: [
      "Pocha la cebolla y los pimientos 10 min con aceite.",
      "Añade el calabacín y cocina 8 min.",
      "Añade el tomate, una pizca de azúcar y sal y cocina 10 min.",
      "Haz el emperador a la plancha 2–3 min por lado y sirve sobre el pisto.",
    ],
  },
  zucchiniOmelette: {
    title: "Tortilla de calabacín y cebolla",
    minutes: 30,
    ingredients: [item("eggs", 5), item("zucchini", 2, "en dados"), item("onion", 1, "en juliana")],
    pantry: ["oliveOil", "salt"],
    steps: [
      "Pocha la cebolla y el calabacín con aceite y sal a fuego medio 15 min, hasta que estén dorados.",
      "Escúrrelos y mézclalos con los huevos batidos.",
      "Cuaja en una sartén pequeña 3 min, da la vuelta con un plato y cuaja 2 min más.",
    ],
  },
  leekAndPepperScramble: {
    title: "Revuelto de puerro y pimiento",
    minutes: 20,
    ingredients: [
      item("eggs", 5),
      item("leek", 2, "en rodajas finas"),
      item("redPepper", 1, "en tiras"),
      item("greenPepper", 1, "en tiras"),
    ],
    pantry: ["oliveOil", "salt"],
    steps: [
      "Pocha el puerro y los pimientos con aceite y sal a fuego medio 12 min.",
      "Baja el fuego, añade los huevos batidos y remueve hasta que cuajen pero sigan jugosos.",
    ],
  },
  tunaStuffedEggs: {
    title: "Huevos rellenos de atún con patata y pimiento",
    minutes: 30,
    ingredients: [
      item("eggs", 6),
      item("tuna", 2, "escurrido"),
      item("potato", 260),
      item("roastedPeppers", 1),
      item("tomatoSauce", 50),
      item("saladMix", 1),
    ],
    pantry: ["oliveOil", "salt", "mayonnaise"],
    steps: [
      "Cuece los huevos 10 min y la patata con piel 20–25 min. Enfría.",
      "Parte los huevos, saca las yemas y mézclalas con el atún, el tomate frito y una cucharada de mayonesa.",
      "Rellena las claras y reserva una yema para rallar por encima.",
      "Sirve con la patata en rodajas, los pimientos asados y la ensalada aliñada.",
    ],
  },
  bakedEggsWithPisto: {
    title: "Huevos al horno con pisto",
    minutes: 40,
    ingredients: [
      item("eggs", 4),
      item("zucchini", 1, "en dados"),
      item("redPepper", 1, "en dados"),
      item("greenPepper", 1, "en dados"),
      item("onion", 1, "en dados"),
      item("crushedTomato", 400),
    ],
    pantry: ["oliveOil", "salt", "garlic", "sugar"],
    steps: [
      "Haz el pisto: pocha la cebolla y los pimientos 10 min, añade el calabacín 8 min y el tomate 10 min.",
      "Pásalo a una fuente, haz 4 huecos y casca un huevo en cada uno.",
      "Hornea a 200 °C 8–10 min, hasta que cuajen las claras.",
    ],
  },
} as const satisfies Record<string, Recipe>;
