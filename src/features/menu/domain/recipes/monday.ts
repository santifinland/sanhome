import type { Recipe } from "../types";
import { item } from "./item";

/** Lunes. Comida: pollo/pavo + verdura + patata. Cena: carne + verdura (cerdo, carne picada). */
export const MONDAY_RECIPES = {
  ovenChickenThighs: {
    title: "Contramuslos al horno con patata, pimiento y calabacín",
    minutes: 55,
    ingredients: [
      item("chickenThigh", 500),
      item("potato", 260, "en rodajas finas"),
      item("redPepper", 1, "en tiras"),
      item("zucchini", 1, "en medias lunas"),
      item("onion", 1, "en juliana"),
    ],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic", "paprika", "thyme"],
    steps: [
      "Precalienta el horno a 200 °C.",
      "Mezcla en una bandeja la patata, la cebolla, el pimiento y el calabacín con un chorro de aceite y sal. Hornea 20 min.",
      "Sazona los contramuslos con sal, pimienta, ajo picado, pimentón y tomillo.",
      "Colócalos sobre las verduras y hornea 25–30 min más, dándoles la vuelta a mitad.",
      "Deja reposar 5 min y sirve con el jugo de la bandeja.",
    ],
  },
  stewedDrumsticks: {
    title: "Muslos de pollo guisados con patata y zanahoria",
    minutes: 60,
    ingredients: [
      item("chickenDrumstick", 700, "≈ 4 muslos"),
      item("potato", 260, "chascada"),
      item("carrot", 300, "en rodajas"),
      item("greenPepper", 1, "picado"),
      item("onion", 1, "picada"),
    ],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic", "bayLeaf", "whiteWine", "paprika"],
    steps: [
      "Salpimienta los muslos y dóralos en una cazuela con aceite. Reserva.",
      "En el mismo aceite sofríe la cebolla, el pimiento y 2 dientes de ajo 10 min.",
      "Añade el pimentón, vuelve a meter el pollo y riega con medio vaso de vino; deja evaporar 2 min.",
      "Cubre con agua, añade el laurel y cuece tapado 20 min.",
      "Incorpora la patata y la zanahoria y cuece 20 min más, hasta que la patata esté tierna.",
    ],
  },
  garlicChickenThighs: {
    title: "Contramuslos al ajillo con patatas panaderas y judías verdes",
    minutes: 45,
    ingredients: [
      item("chickenThigh", 500, "en trozos"),
      item("potato", 260, "en rodajas finas"),
      item("greenBeans", 400, "en trozos"),
      item("onion", 1, "en juliana"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "parsley", "whiteWine"],
    steps: [
      "Pocha la patata y la cebolla en una sartén con aceite a fuego medio 20 min, tapado. Sala y reserva.",
      "Cuece las judías verdes 8 min en agua con sal (o 5 min al vapor).",
      "Dora el pollo salado con aceite. Añade 4 dientes de ajo laminados y dóralos sin quemar.",
      "Riega con medio vaso de vino, deja reducir 3 min y espolvorea perejil.",
      "Sirve el pollo con las patatas panaderas y las judías.",
    ],
  },
  lemonRoastDrumsticks: {
    title: "Muslos asados al limón con patata, calabacín y zanahoria",
    minutes: 55,
    ingredients: [
      item("chickenDrumstick", 700, "≈ 4 muslos"),
      item("potato", 260, "en gajos"),
      item("zucchini", 1, "en rodajas gruesas"),
      item("carrot", 200, "en bastones"),
      item("lemon", 1, "zumo y ralladura"),
    ],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic", "rosemary"],
    steps: [
      "Marina los muslos 15 min con el zumo y la ralladura del limón, ajo picado, romero, sal y pimienta.",
      "Precalienta el horno a 200 °C y hornea la patata y la zanahoria con aceite y sal 15 min.",
      "Añade los muslos con su marinada y el calabacín.",
      "Hornea 35 min, girando el pollo a mitad, hasta que la piel esté dorada.",
    ],
  },
  stuffedEggplant: {
    title: "Berenjenas rellenas de carne",
    minutes: 50,
    ingredients: [
      item("eggplant", 2, "partidas a lo largo"),
      item("mixedMince", 250),
      item("onion", 1, "picada"),
      item("tomatoSauce", 150),
      item("gratinCheese", 50),
    ],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic", "oregano"],
    steps: [
      "Haz cortes en la pulpa de las berenjenas, sala, riega con aceite y hornea a 200 °C 25 min.",
      "Vacía la pulpa con una cuchara dejando 1 cm de borde y pícala.",
      "Sofríe la cebolla y el ajo, añade la carne y dórala. Incorpora la pulpa, el tomate y el orégano; 5 min.",
      "Rellena las berenjenas, cubre con queso y gratina 8–10 min.",
    ],
  },
  stuffedZucchini: {
    title: "Calabacines rellenos de carne",
    minutes: 45,
    ingredients: [
      item("zucchini", 2, "partidos a lo largo"),
      item("mixedMince", 250),
      item("onion", 1, "picada"),
      item("redPepper", 1, "picado"),
      item("tomatoSauce", 150),
      item("gratinCheese", 50),
    ],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic", "oregano"],
    steps: [
      "Vacía los calabacines con una cuchara y pica la pulpa. Hornea las barcas 10 min a 200 °C.",
      "Sofríe la cebolla, el pimiento y el ajo 8 min. Añade la carne y dórala.",
      "Incorpora la pulpa, el tomate y el orégano y cocina 5 min. Salpimienta.",
      "Rellena, cubre con queso y gratina 10 min.",
    ],
  },
  miniBurgers: {
    title: "Hamburguesitas caseras con verduras salteadas",
    minutes: 35,
    ingredients: [
      item("mixedMince", 400),
      item("eggs", 1),
      item("onion", 1, "media picada fina, media en juliana"),
      item("redPepper", 1, "en tiras"),
      item("zucchini", 1, "en bastones"),
    ],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic", "parsley", "breadcrumbs"],
    steps: [
      "Mezcla la carne con el huevo, media cebolla muy picada, ajo, perejil, 2 cucharadas de pan rallado, sal y pimienta.",
      "Forma 8 hamburguesitas pequeñas y aplánalas.",
      "Saltea a fuego fuerte la otra media cebolla, el pimiento y el calabacín 8 min con aceite y sal.",
      "Haz las hamburguesitas a la plancha 3 min por cada lado y sirve con las verduras.",
    ],
  },
  marinatedPorkLoin: {
    title: "Lomo marinado con pimientos",
    minutes: 30,
    ingredients: [
      item("porkLoin", 400, "en filetes"),
      item("redPepper", 1, "en tiras"),
      item("greenPepper", 2, "en tiras"),
      item("onion", 1, "en juliana"),
      item("lemon", 1, "zumo"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "paprika", "oregano", "cumin"],
    steps: [
      "Marina el lomo al menos 30 min (o desde la noche anterior) con aceite, ajo picado, pimentón, orégano, comino, el zumo de limón y sal.",
      "Pocha la cebolla y los pimientos con aceite y sal 15 min a fuego medio.",
      "Haz los filetes a la plancha bien caliente 2 min por lado.",
      "Sirve el lomo sobre los pimientos.",
    ],
  },
} as const satisfies Record<string, Recipe>;
