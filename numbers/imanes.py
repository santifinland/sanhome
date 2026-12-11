"""
Numeros y simbolos magneticos - v3 (2 imanes embebidos por pieza)
Genera STL para: "1" (azul) y "+", "=" (negro con ribete azul).

Estrategia de color (un solo cambio de filamento por placa):
  - Simbolos: base NEGRA de z=0 a Z_CAMBIO con la silueta exterior completa.
    Encima, de Z_CAMBIO a Z_TOTAL, solo el RIBETE AZUL (silueta - simbolo).
    Resultado: simbolo negro hundido 1.2 mm, rodeado de un marco azul.
    Como en ninguna capa conviven los dos colores -> 1 solo cambio.
  - "1": todo azul, en su propia placa (0 cambios).

Iman: EMBEBIDO. Cavidad cerrada por abajo (suelo fino) y por arriba.
  Se pausa la impresion justo antes de la primera capa que cierra la cavidad,
  se mete el iman y se reanuda. No se puede sacar.
"""
import numpy as np
import shapely
from shapely.geometry import box, Polygon, Point
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
import trimesh
from pathlib import Path

OUT = Path(__file__).parent / "stl"
OUT.mkdir(exist_ok=True)

# ---------------- PARAMETROS ----------------
CAPA = 0.2           # altura de capa del perfil de impresion
IMAN_D = 10.0        # diametro del iman (mm)  <- ajustar con medidas reales
IMAN_H = 1.5         # altura del iman (mm)    <- ajustar
HOLGURA_D = 0.3      # holgura en diametro
HOLGURA_TECHO = 0.2  # aire sobre el iman para que la boquilla no lo toque
SUELO = 0.6          # plastico entre iman y armario (3 capas). Menos = mas fuerza
TAPA = 1.0           # plastico negro sobre el iman antes del ribete


def a_capa(z):
    return round(np.ceil(z / CAPA - 1e-6) * CAPA, 3)


POCKET_D = IMAN_D + HOLGURA_D
POCKET_Z0 = SUELO
POCKET_Z1 = a_capa(SUELO + IMAN_H + HOLGURA_TECHO)   # techo de la cavidad = altura de pausa
Z_CAMBIO = a_capa(POCKET_Z1 + TAPA)                  # cambio negro -> azul
RIBETE_H = 1.2       # altura del ribete azul (6 capas)
Z_TOTAL = round(Z_CAMBIO + RIBETE_H, 3)
RIBETE_W = 3.5       # anchura del ribete (mm)
REDONDEO = 2.0       # radio de redondeo de esquinas en planta


def suave(p, r=REDONDEO):
    """Redondea esquinas convexas y concavas."""
    return p.buffer(-r, join_style=1).buffer(2 * r, join_style=1).buffer(-r, join_style=1)


def extruir(poly, z0, z1):
    m = trimesh.creation.extrude_polygon(poly, z1 - z0)
    m.apply_translation([0, 0, z0])
    return m


def cavidades(centros):
    piezas = []
    for (x, y) in centros:
        h = POCKET_Z1 - POCKET_Z0
        c = trimesh.creation.cylinder(radius=POCKET_D / 2, height=h, sections=96)
        c.apply_translation([x, y, POCKET_Z0 + h / 2])
        piezas.append(c)
    return trimesh.boolean.union(piezas) if len(piezas) > 1 else piezas[0]


def comprobar_pared(silueta, centros, nombre, minimo=2.0):
    for (x, y) in centros:
        d = silueta.exterior.distance(Point(x, y)) if silueta.geom_type == "Polygon" else \
            silueta.boundary.distance(Point(x, y))
        pared = d - POCKET_D / 2
        print(f"  {nombre}: pared minima junto al iman = {pared:.1f} mm")
        assert pared >= minimo, f"{nombre}: pared insuficiente"


# ---------------- FORMAS ----------------
def forma_uno():
    H, tallo = 70.0, 16.0
    stem = box(-tallo / 2, 0, tallo / 2, H)
    # banderin: barra inclinada que sale de la parte alta del tallo hacia la izquierda
    t = tallo / 2
    flag = Polygon([(t, H), (-t, H), (-25, H - 11), (-25, H - 22), (-t, H - 14)])
    pie = box(-20, 0, 20, 11)
    p = unary_union([stem, flag, pie])
    p = p.intersection(box(-100, 0, 100, H))  # recorta lo que asome por arriba
    return suave(p)


def forma_mas():
    L, w = 56.0, 16.0
    return suave(unary_union([box(-L / 2, -w / 2, L / 2, w / 2), box(-w / 2, -L / 2, w / 2, L / 2)]))


def forma_igual():
    L, w, gap = 56.0, 14.0, 9.0
    a = box(-L / 2, gap / 2, L / 2, gap / 2 + w)
    b = box(-L / 2, -gap / 2 - w, L / 2, -gap / 2)
    return suave(unary_union([a, b]))


def silueta_exterior(simbolo):
    # varias piezas (el "=") -> envolvente convexa, asi queda un solo bloque limpio
    if simbolo.geom_type == "MultiPolygon":
        simbolo = simbolo.convex_hull
    return simbolo.buffer(RIBETE_W, join_style=1)


# ---------------- GENERAR ----------------
def guardar(m, nombre):
    assert m.is_watertight, nombre
    m.export(OUT / nombre)
    b = m.bounds
    print(f"  -> {nombre}: {b[1][0]-b[0][0]:.1f} x {b[1][1]-b[0][1]:.1f} x {b[1][2]-b[0][2]:.1f} mm")


print("Uno (azul entero):")
uno = forma_uno()
c_uno = [(uno.centroid.x, uno.centroid.y)]
# el centroide cae en el tallo; lo forzamos al eje del tallo
SEP_UNO = 13.0  # distancia de cada iman al centroide, a lo largo del tallo
c_uno = [(0.0, c_uno[0][1] - SEP_UNO), (0.0, c_uno[0][1] + SEP_UNO)]
comprobar_pared(uno, c_uno, "uno")
m = extruir(uno, 0, Z_TOTAL).difference(cavidades(c_uno))
guardar(m, "uno_AZUL.stl")

CENTROS = {"mas": [(0.0, -14.0), (0.0, 14.0)],      # en el brazo vertical
           "igual": [(-16.0, 0.0), (16.0, 0.0)]}     # en la franja central
for nombre, forma in [("mas", forma_mas()), ("igual", forma_igual())]:
    print(f"{nombre}:")
    sil = silueta_exterior(forma)
    centros = CENTROS[nombre]
    comprobar_pared(sil, centros, nombre)
    base = extruir(sil, 0, Z_CAMBIO).difference(cavidades(centros))
    ribete = extruir(sil.difference(forma), Z_CAMBIO, Z_TOTAL)
    guardar(base, f"{nombre}_base_NEGRO.stl")
    guardar(ribete, f"{nombre}_ribete_AZUL.stl")

# vista previa
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MPoly, Circle

AZUL, NEGRO, FONDO = "#2f7fd8", "#1a1a1a", "#3a3a3a"
fig, axes = plt.subplots(2, 3, figsize=(12, 8), facecolor="#2b2b2b")


def pinta(ax, geom, color, **kw):
    geoms = geom.geoms if hasattr(geom, "geoms") else [geom]
    for g in geoms:
        ax.add_patch(MPoly(np.array(g.exterior.coords), closed=True, fc=color, ec="none", **kw))
        for i in g.interiors:
            ax.add_patch(MPoly(np.array(i.coords), closed=True, fc=ax.get_facecolor(), ec="none"))


piezas = [("1", uno, None), ("+", forma_mas(), silueta_exterior(forma_mas())),
          ("=", forma_igual(), silueta_exterior(forma_igual()))]
for j, (t, f, sil) in enumerate(piezas):
    ax = axes[0, j]; ax.set_facecolor(NEGRO)
    if sil is None:
        pinta(ax, f, AZUL)
    else:
        pinta(ax, sil, AZUL); pinta(ax, f, "#000000")
    ax.set_title(f"'{t}' frente (sobre armario negro)", color="w", fontsize=10)
    ax2 = axes[1, j]; ax2.set_facecolor("#2b2b2b")
    pinta(ax2, sil if sil is not None else f, AZUL if sil is None else NEGRO)
    if sil is not None:
        ax2.add_patch(MPoly(np.array(sil.exterior.coords), closed=True, fc="none", ec="#888", lw=1))
    for cc in (c_uno if sil is None else CENTROS["mas" if t == "+" else "igual"]):
        ax2.add_patch(Circle(cc, POCKET_D / 2, fc="#c0c0c0", ec="w"))
    ax2.set_title(f"'{t}' trasera (iman Ø{POCKET_D:.1f} oculto dentro)", color="w", fontsize=10)
    for a in (ax, ax2):
        a.set_aspect("equal"); a.autoscale_view(); a.set_xticks([]); a.set_yticks([])
        a.relim(); a.margins(0.1)
        g = sil if sil is not None else f
        x0, y0, x1, y1 = g.bounds
        a.set_xlim(x0 - 8, x1 + 8); a.set_ylim(y0 - 8, y1 + 8)
plt.tight_layout()
plt.savefig(OUT.parent / "vista_previa.png", dpi=110, facecolor=fig.get_facecolor())
print(f"""
RESUMEN
  Suelo bajo el iman: {SUELO} mm   Cavidad: z {POCKET_Z0}-{POCKET_Z1} mm
  PAUSA (meter iman): antes de la capa que empieza en z={POCKET_Z1} mm
                      (capa n.{int(round(POCKET_Z1/CAPA))+1}, en el deslizador de Bambu: {POCKET_Z1+CAPA:.1f} mm)
  CAMBIO negro->azul: z={Z_CAMBIO} mm (solo + e =)
  Grosor total: {Z_TOTAL} mm""")
