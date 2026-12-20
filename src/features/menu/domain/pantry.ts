/** Staples kept at home: recipes name them, the weekly list only reminds to check them. */
export const PANTRY = {
  oliveOil: "aceite de oliva virgen extra",
  salt: "sal",
  blackPepper: "pimienta negra",
  garlic: "ajo",
  paprika: "pimentón dulce",
  cumin: "comino",
  bayLeaf: "laurel",
  whiteWine: "vino blanco",
  oregano: "orégano",
  parsley: "perejil",
  thyme: "tomillo",
  rosemary: "romero",
  flour: "harina",
  breadcrumbs: "pan rallado",
  staleBread: "pan del día anterior",
  sherryVinegar: "vinagre de Jerez",
  vinegar: "vinagre",
  sugar: "azúcar",
  mayonnaise: "mayonesa",
  honey: "miel",
  chilli: "guindilla",
  saffron: "azafrán o colorante",
  stock: "caldo de pescado o verduras",
  skewers: "palillos de brocheta",
} as const;

export type PantryItem = keyof typeof PANTRY;
