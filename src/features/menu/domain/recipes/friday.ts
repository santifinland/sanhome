import type { Recipe } from "../types";
import { item } from "./item";

const PIZZA_START = ["Precalienta el horno a 220 °C con la bandeja dentro.", "Extiende la masa sobre su papel."];
const PIZZA_BAKE = "Hornea 12–14 min, hasta que los bordes estén dorados.";

/** Viernes. Comida: arroz o pasta + verdura (pollo/gambas, ternera, huevo/salmón). Cena: pizza. */
export const FRIDAY_RECIPES = {
  pastaWithBroccoli: {
    title: "Macarrones con brócoli y pollo",
    minutes: 25,
    ingredients: [
      item("macaroni", 160),
      item("broccoli", 1, "en ramilletes pequeños"),
      item("chickenBreast", 250, "en dados"),
      item("gratinCheese", 30),
    ],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic", "chilli"],
    steps: [
      "Cuece la pasta según el paquete; añade el brócoli los últimos 4 min. Escurre guardando un vaso del agua.",
      "Dora el pollo salpimentado con aceite y ajo laminado.",
      "Junta la pasta, el brócoli y el pollo con un chorro del agua de cocción y el queso.",
    ],
  },
  riceWithPrawns: {
    title: "Arroz con verduras y gambas",
    minutes: 40,
    ingredients: [
      item("rice", 160),
      item("mixedVegetables", 300),
      item("prawns", 200),
      item("onion", 1, "picada"),
      item("crushedTomato", 100),
    ],
    pantry: ["oliveOil", "salt", "garlic", "paprika", "saffron", "stock"],
    steps: [
      "Saltea las gambas 1 min y reserva.",
      "Sofríe la cebolla y el ajo, añade la menestra 5 min y el tomate 3 min.",
      "Añade el arroz y el pimentón, rehoga 1 min y vierte 500 ml de caldo caliente con el azafrán.",
      "Cuece 17 min (10 a fuego fuerte y 7 suave); añade las gambas los últimos 3 min. Reposa 5 min.",
    ],
  },
  stuffedPeppers: {
    title: "Pimientos rellenos de arroz y ternera",
    minutes: 60,
    ingredients: [
      item("redPepper", 4, "medianos"),
      item("beefMince", 250),
      item("rice", 80),
      item("onion", 1, "picada"),
      item("tomatoSauce", 200),
    ],
    pantry: ["oliveOil", "salt", "garlic", "oregano"],
    steps: [
      "Cuece el arroz 10 min (quedará a medio hacer) y escurre.",
      "Sofríe la cebolla y el ajo, dora la carne y añade la mitad del tomate, el orégano y sal. Mezcla con el arroz.",
      "Corta la tapa de los pimientos, vacíalos y rellénalos.",
      "Colócalos de pie en una fuente con el resto del tomate y hornea a 180 °C 40 min.",
    ],
  },
  spaghettiWithSalmon: {
    title: "Espaguetis con salmón y espinacas",
    minutes: 25,
    ingredients: [
      item("spaghetti", 160),
      item("salmon", 250, "sin piel, en dados"),
      item("spinach", 200),
      item("lemon", 1, "ralladura y zumo"),
    ],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic"],
    steps: [
      "Cuece la pasta según el paquete y guarda un vaso del agua.",
      "Saltea el ajo y el salmón 2 min; añade las espinacas hasta que se reduzcan.",
      "Junta con la pasta, un chorro del agua de cocción, la ralladura y el zumo de limón. Salpimienta.",
    ],
  },
  mushroomTunaPizza: {
    title: "Pizza de champiñón y atún",
    minutes: 25,
    ingredients: [
      item("pizzaDough", 1),
      item("tomatoSauce", 100),
      item("mozzarella", 125),
      item("mushrooms", 125),
      item("tuna", 2, "escurrido"),
    ],
    pantry: ["oliveOil", "oregano"],
    steps: [
      ...PIZZA_START,
      "Saltea el champiñón 3 min para que suelte el agua.",
      "Unta el tomate y reparte la mozzarella, el champiñón y el atún. Espolvorea orégano.",
      PIZZA_BAKE,
    ],
  },
  anchovyCaperPizza: {
    title: "Pizza de anchoa y alcaparras",
    minutes: 25,
    ingredients: [
      item("pizzaDough", 1),
      item("tomatoSauce", 100),
      item("mozzarella", 125),
      item("anchovies", 1),
      item("capers", 1, "una cucharada"),
    ],
    pantry: ["oliveOil", "oregano"],
    steps: [
      ...PIZZA_START,
      "Unta el tomate y reparte la mozzarella.",
      PIZZA_BAKE,
      "Al sacarla, añade las anchoas, las alcaparras y un hilo de aceite.",
    ],
  },
  pearGorgonzolaPizza: {
    title: "Pizza de pera y gorgonzola",
    minutes: 25,
    ingredients: [
      item("pizzaDough", 1),
      item("mozzarella", 100),
      item("gorgonzola", 100, "desmenuzado"),
      item("pear", 1, "en láminas finas"),
    ],
    pantry: ["oliveOil", "blackPepper", "honey"],
    steps: [
      ...PIZZA_START,
      "Pinta la masa con aceite (sin tomate).",
      "Reparte la mozzarella, la pera y el gorgonzola.",
      PIZZA_BAKE,
      "Al sacarla, un hilo de miel y pimienta.",
    ],
  },
  pineappleBaconPizza: {
    title: "Pizza de piña y bacon",
    minutes: 25,
    ingredients: [
      item("pizzaDough", 1),
      item("tomatoSauce", 100),
      item("mozzarella", 125),
      item("pineapple", 1, "3 rodajas escurridas"),
      item("baconCubes", 75),
    ],
    pantry: ["oregano"],
    steps: [...PIZZA_START, "Unta el tomate y reparte la mozzarella, la piña en trozos y el bacon.", PIZZA_BAKE],
  },
} as const satisfies Record<string, Recipe>;
