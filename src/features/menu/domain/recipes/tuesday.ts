import type { Recipe } from "../types";
import { item } from "./item";

/**
 * Martes. Comida: legumbre + verduras, de bote (400 g escurrido para dos). Cena: pescado + verdura, más los
 * calamares rellenos que la hoja reserva para la quinta semana.
 */
export const TUESDAY_RECIPES = {
  chickpeasWithSpinach: {
    title: "Garbanzos con espinacas",
    minutes: 25,
    ingredients: [
      item("cookedChickpeas", 400, "lavados y escurridos"),
      item("spinach", 300),
      item("onion", 1, "picada"),
      item("eggs", 2, "cocidos, opcional"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "paprika", "cumin", "staleBread"],
    steps: [
      "Fríe en aceite 2 dientes de ajo y una rebanada de pan; tritúralos con un poco de agua, el pimentón y el comino.",
      "Pocha la cebolla 8 min y añade las espinacas hasta que se reduzcan.",
      "Incorpora los garbanzos, el majado y un vaso de agua. Cuece 10 min a fuego suave.",
      "Sala y sirve con el huevo cocido en cuartos.",
    ],
  },
  lentilsWithPumpkin: {
    title: "Lentejas con calabaza",
    minutes: 25,
    ingredients: [
      item("cookedLentils", 400, "lavadas y escurridas"),
      item("pumpkin", 250, "en dados"),
      item("carrot", 100, "en dados"),
      item("onion", 1, "picada"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "paprika", "cumin", "bayLeaf"],
    steps: [
      "Sofríe la cebolla, la zanahoria y 1 diente de ajo 8 min.",
      "Añade la calabaza, el pimentón y el comino; remueve 1 min.",
      "Cubre con agua, añade el laurel y cuece 12 min hasta que la calabaza esté tierna.",
      "Incorpora las lentejas, cuece 5 min más y ajusta de sal.",
    ],
  },
  sauteedWhiteBeans: {
    title: "Judías blancas salteadas con verduras",
    minutes: 20,
    ingredients: [
      item("cookedWhiteBeans", 400, "lavadas y escurridas"),
      item("zucchini", 1, "en dados"),
      item("onion", 1, "picada"),
      item("tomato", 150, "rallado"),
    ],
    pantry: ["oliveOil", "salt", "garlic", "paprika", "parsley"],
    steps: [
      "Sofríe la cebolla y 2 dientes de ajo 6 min.",
      "Añade el calabacín y saltea 5 min a fuego vivo.",
      "Incorpora el tomate y el pimentón y cocina 5 min.",
      "Añade las judías y medio vaso de agua, calienta 3 min, sala y termina con perejil.",
    ],
  },
  stewedBroadBeans: {
    title: "Habas estofadas con verduras y huevo escalfado",
    minutes: 30,
    ingredients: [
      item("broadBeans", 400),
      item("leek", 1, "en rodajas"),
      item("carrot", 150, "en dados"),
      item("onion", 1, "picada"),
      item("eggs", 2),
    ],
    pantry: ["oliveOil", "salt", "garlic", "whiteWine", "bayLeaf"],
    steps: [
      "Pocha la cebolla, el puerro, la zanahoria y el ajo 10 min.",
      "Añade las habas congeladas y el vino y deja evaporar 2 min.",
      "Cubre a ras con agua, añade el laurel y cuece 12 min.",
      "Casca los huevos encima, tapa y cuece 3–4 min hasta que cuajen las claras.",
    ],
  },
  salmonWithBroccoli: {
    title: "Salmón con brócoli salteado",
    minutes: 20,
    ingredients: [item("salmon", 460, "≈ 230 g por persona"), item("broccoli", 1, "en ramilletes"), item("lemon", 1)],
    pantry: ["oliveOil", "salt", "blackPepper", "garlic"],
    steps: [
      "Cuece el brócoli al vapor 5 min.",
      "Saltéalo 2 min con aceite y ajo laminado. Sala.",
      "Haz el salmón a la plancha, primero por la piel, 4 min, y 2 min por el otro lado.",
      "Sirve con un chorro de limón.",
    ],
  },
  seaBassWithCarrots: {
    title: "Lubina al horno con zanahorias asadas",
    minutes: 35,
    ingredients: [item("seaBass", 2, "abierta en lomos o entera"), item("carrot", 500, "en bastones"), item("lemon", 1)],
    pantry: ["oliveOil", "salt", "garlic", "cumin", "parsley"],
    steps: [
      "Hornea las zanahorias con aceite, sal y comino a 200 °C 20 min.",
      "Añade la lubina salada, con rodajas de limón, y hornea 12–15 min.",
      "Dora 2 dientes de ajo laminados en aceite y viértelos sobre el pescado con perejil.",
    ],
  },
  tunaBellyWithPeppers: {
    title: "Ventresca con pimientos asados",
    minutes: 50,
    ingredients: [item("tunaBelly", 2), item("redPepper", 3, "enteros"), item("onion", 1, "entera")],
    pantry: ["oliveOil", "salt", "garlic", "sherryVinegar"],
    steps: [
      "Asa los pimientos y la cebolla enteros a 200 °C 40–45 min, girándolos a mitad.",
      "Tapa los pimientos 10 min para que suden, pélalos y córtalos en tiras; corta la cebolla en juliana.",
      "Aliña con aceite, vinagre, sal y un ajo muy picado.",
      "Sirve templado con la ventresca escurrida por encima.",
    ],
  },
  grilledCuttlefish: {
    title: "Sepia a la plancha con verduras",
    minutes: 25,
    ingredients: [
      item("cuttlefish", 460),
      item("zucchini", 1, "en rodajas"),
      item("greenPepper", 1, "en tiras"),
      item("onion", 1, "en juliana"),
      item("lemon", 1),
    ],
    pantry: ["oliveOil", "salt", "garlic", "parsley"],
    steps: [
      "Descongela la sepia la noche anterior y sécala bien.",
      "Haz las verduras a la plancha con aceite y sal hasta que estén tiernas.",
      "Prepara un ajillo: ajo y perejil picados con aceite.",
      "Haz la sepia a la plancha muy caliente 2–3 min por lado y riégala con el ajillo y limón.",
    ],
  },
  stuffedSquid: {
    title: "Calamares rellenos en salsa",
    minutes: 60,
    ingredients: [
      item("squid", 460, "tubos y patas"),
      item("onion", 1, "picada"),
      item("greenPepper", 1, "picado"),
      item("eggs", 1, "cocido"),
      item("crushedTomato", 400),
    ],
    pantry: ["oliveOil", "salt", "garlic", "whiteWine", "bayLeaf", "breadcrumbs"],
    steps: [
      "Pica las patas de los calamares.",
      "Sofríe media cebolla, el pimiento y el ajo 8 min; añade las patas 3 min, el huevo picado y 2 cucharadas de pan rallado.",
      "Rellena los tubos sin llenarlos del todo y ciérralos con un palillo.",
      "Dóralos en una cazuela. Añade la otra media cebolla, el tomate, el vino y el laurel.",
      "Cuece tapado 30 min a fuego suave, hasta que estén tiernos.",
    ],
  },
} as const satisfies Record<string, Recipe>;
