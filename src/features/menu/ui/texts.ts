import type { Meal } from "../domain/recipeUses";
import type { Section, Unit, WeekNumber } from "../domain/types";

/** Number formatting of the tool (decimal comma). */
export const LOCALE = "es-ES";

/** All user-facing copy of the weekly menu tool (Spanish). */
export const TEXTS = {
  title: "Menú semanal",
  subtitle:
    "Rotación de cuatro semanas sacada de la hoja escrita a mano. Elige la semana, toca un plato para ver la receta y llévate la lista de la compra de Mercadona.",
  weekLabel: (week: WeekNumber): string => `Semana ${week}`,
  weekShort: (week: WeekNumber): string => `S${week}`,
  weeksHeading: "Semana",
  dayHeading: "Día",
  proposed: "propuesta",
  proposedHint: "Hueco en blanco en la hoja: plato propuesto del mismo tipo.",
  fifthWeek: "Meses de cinco semanas: el martes por la noche, en la semana 5, tocan",
  shoppingHeading: "Lista de la compra",
  shoppingHint: "Suma de todas las recetas de la semana, redondeada al formato de venta. Marca lo que ya tengas.",
  need: "necesitas",
  pantryHeading: "Despensa (revisa que no falte)",
  back: "← Volver al menú",
  servings: (n: number): string => `${n} personas`,
  minutes: (n: number): string => `${n} min`,
  ingredientsHeading: "Ingredientes y compra en Mercadona",
  ingredientColumn: "Ingrediente",
  quantityColumn: "Cantidad",
  formatColumn: "Formato en Mercadona",
  pantryLine: "De la despensa:",
  stepsHeading: "Preparación",
  usedIn: "En el menú",
  notesHeading: "Raciones y cómo se ha leído la hoja",
  notes: [
    "Todas las recetas son para 2 personas, con las cantidades anotadas en la hoja: unos 230 g de pescado o carne, 250 g de verdura y 130 g de patata por persona.",
    "Legumbre: 240 g cocida por persona en los guisos del sábado (100 g en seco). Los martes se usa un bote de 400 g escurrido para dos.",
    "El wrap de pollo sigue la nota: 150 g de pollo, 150 g de pimiento y 300 g de champiñón.",
    "Pescado para tener congelado (nota de la hoja): gallo, emperador, merluza y bacalao.",
    "Las columnas se han leído como lunes a domingo. El desayuno estaba vacío.",
    "Martes comida S2, «lentejas - calab.»: lentejas con calabaza.",
    "Miércoles comida S2: el gallo y el «puerro/pim. + huevo» están tachados; queda merluza.",
    "Miércoles cena S3, «huevo relleno patata/pern… atún»: huevos rellenos de atún con patata y pimiento.",
    "Jueves comida S2, «coles»: coles de Bruselas. Viernes comida S3, «TH pimiento relleno»: pimientos rellenos de arroz y ternera.",
    "Lunes cena: las flechas junto a S2–S4 no se han interpretado; se mantiene el orden escrito.",
    "Los formatos de Mercadona son orientativos: comprueba el envase en la tienda o en la app.",
  ],
} as const;

export const MEAL_LABELS: Readonly<Record<Meal, string>> = { lunch: "Comida", dinner: "Cena" };

export const SECTION_LABELS: Readonly<Record<Section, string>> = {
  produce: "Fruta y verdura",
  meat: "Carne y charcutería",
  fish: "Pescadería",
  frozen: "Congelados",
  chilled: "Huevos, lácteos y masas refrigeradas",
  tins: "Conservas",
  dryGoods: "Legumbres, arroz y pasta",
};

export const UNIT_LABELS: Readonly<Record<Unit, Readonly<{ one: string; many: string }>>> = {
  g: { one: "g", many: "g" },
  piece: { one: "ud", many: "ud" },
  tin: { one: "lata", many: "latas" },
  jar: { one: "bote", many: "botes" },
};
