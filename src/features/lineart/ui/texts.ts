import type { DrawingMode, EdgeStyle } from "../domain/types";

/** All user-facing copy of the line-art tool (Spanish). */
export const TEXTS = {
  title: "De foto de mueble a dibujo de líneas",
  subtitle: "Todo ocurre en tu navegador: la foto no se sube a ningún sitio. Selecciona el mueble, ajusta y guarda el dibujo.",
  sampleName: "Aparador (ejemplo)",
  fallbackName: "Foto",
  pickPhoto: "Elegir foto",
  selectFurniture: "Seleccionar mueble",
  showDrawing: "Ver dibujo",
  clearSelection: "Dibujar toda la foto",
  tapInclude: "Tocar añade",
  tapExclude: "Tocar quita",
  selectHint: "Arrastra un recuadro alrededor del mueble. Si falta o sobra algo, toca esa zona para añadirla o quitarla.",
  save: "Guardar dibujo",
  styleHeading: "Estilo",
  modeHeading: "Dibujo",
  busy: "Procesando…",
  drawingAlt: "Dibujo de líneas generado",
  originalAlt: "Foto original",
  titleBlock: { piece: "Pieza", style: "Estilo", size: "Tamaño", noSize: "—" },
  controls: {
    blurSigma: "Suavizado",
    sensitivity: "Sensibilidad de bordes",
    minSpecklePx: "Eliminar motas menores de",
    straightOnly: "Solo líneas rectas",
    minLinePx: "Longitud mínima de línea",
    thickness: "Grosor de línea",
    workingSizePx: "Resolución de trabajo",
    blueInk: "Tinta azul de plano",
    transparentBackground: "Fondo transparente",
  },
  thickness: ["fino", "normal", "grueso", "muy grueso"],
  presets: { cleanPlan: "Plano limpio", fineDetail: "Mucho detalle" },
  messages: {
    loading: "Cargando foto…",
    undecodable: "Este navegador no puede abrir esa foto. Prueba con un JPG o PNG.",
    heic: "Este navegador no puede abrir fotos HEIC. Ponla en JPG: en iPhone, Ajustes › Cámara › Formatos › Más compatible.",
    traceError: "No se pudo procesar la foto. Prueba con una resolución de trabajo menor.",
    noPhoto: "No llegó ninguna foto. Prueba otra vez.",
    segmentError: "No se pudo localizar el mueble. Prueba a recuadrarlo otra vez.",
    downloadingModel: "Descargando el modelo que reconoce el mueble (solo la primera vez, unos 14 MB)…",
    analyzing: "Analizando la foto…",
    segmenting: "Localizando el mueble…",
  },
  help: [
    { title: "Plano", body: "Endereza el mueble y lo redibuja con líneas rectas: travesaños, montantes, puertas y cajones, sin lo que tenga delante ni lo que se ve tras el cristal." },
    { title: "Trazo de la foto", body: "Sigue los bordes de la foto tal cual: sirve para muebles con curvas, pero recoge más ruido." },
    { title: "Técnico", body: "Detector de bordes Canny: contornos finos y continuos, ideal para alzados y siluetas." },
    { title: "Boceto", body: "Diferencia de gaussianas: trazo más orgánico, recoge vetas y cojines como un dibujo a mano." },
    { title: "Seleccionar mueble", body: "Recuadra el mueble y se dibuja solo él, sin lo que tenga delante ni la pared. Toca zonas para afinar." },
    { title: "Si sale ruido", body: "Deja «Solo líneas rectas», sube la longitud mínima o baja la sensibilidad. Una foto frontal es lo que más ayuda." },
  ],
} as const;

export const MODE_LABELS: Readonly<Record<DrawingMode, string>> = { plan: "Plano", trace: "Trazo de la foto" };

export const STYLE_LABELS: Readonly<Record<EdgeStyle, string>> = { technical: "Técnico", sketch: "Boceto", both: "Ambos" };

export const PIXELS_UNIT = "px";

export const formatSize = (width: number, height: number): string => `${width} × ${height} ${PIXELS_UNIT}`;
