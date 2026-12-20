# Guion de impresión: números y símbolos magnéticos (v4, trazo único)

Para la sesión con la Bambu Lab. Con Bambu Studio ya preparado, Santi pulsa Imprimir y mete los imanes.

## Piezas

Todas con el estilo del 1 ya impreso: trazo de 16 mm, puntas cuadradas, esquinas redondeadas 2 mm, 4,6 mm
de grosor y 2 imanes.

| Pieza | Archivos | Color | Medida |
|---|---|---|---|
| 0–9 | `cero_AZUL.stl` … `nueve_AZUL.stl` | PLA Pure azul entero | 70 mm de alto, 45–53 mm de ancho |
| + − × ÷ = | `<nombre>_base_NEGRO.stl` + `<nombre>_ribete_AZUL.stl` (`mas`, `menos`, `por`, `entre`, `igual`) | base negra, ribete azul arriba | 56–63 mm |

- Imán: Ø10 × 1,5 mm (medido); hueco Ø10,3 × 1,8 mm, cerrado entre 0,6 y 2,4 mm. El imán no se ve.
- Pared mínima junto a un imán: 2,8 mm en las cifras y 6,3 mm en los símbolos.

## Impresora

La de juguetes, P1S `thorpedo-p1s` (serie `01P00A460501393`). AMS: hueco 1 PLA Pure azul, hueco 2 PLA
Pure negro, así que el cambio de color es automático.

## Placas

Todas las piezas tienen la pausa en la misma capa, así que cada placa lleva una sola pausa.

- **Placa A (0–4)** y **Placa B (5–9):** todo azul. 10 imanes por placa.
- **Placa C (+ − × ÷ =):** empieza en negro; cambio automático a azul a 3,4 mm. 10 imanes.
- **Pausa:** antes de la capa que empieza en 2,4 mm (en el deslizador: 2,60 mm, capa 13).
- Perfil: capa de 0,2 mm, también la primera (la pausa depende de esto). Cara bonita hacia arriba, tal como
  vienen.

## En Bambu Studio

1. Símbolos: importar `<nombre>_base_NEGRO.stl` y `<nombre>_ribete_AZUL.stl` a la vez → "¿un objeto con
   varias partes?" → **Sí**. Asignar base = negro (hueco 2) y ribete = azul (hueco 1).
2. Cifras: importar los `*_AZUL.stl` de la placa y asignar el hueco 1.
3. Laminar → subir el deslizador a la **capa 13 (2,60 mm)** → clic derecho → **Añadir pausa** → volver a
   laminar.
4. Comprobar en la vista previa que en la capa 12 los huecos se ven abiertos y en la 13 se tapan.
5. Imprimir placa (lo pulsa Santi).

## Durante la pausa (lo importante)

- La impresora **se para sola**. No hace falta pararla a mano.
- **No se espera a que enfríe ni se despega la pieza.** Si se mueve, la capa siguiente sale desplazada y la
  pieza se pierde.
- Meter un imán en cada hueco, con los dedos o con pinzas de plástico (con unas metálicas el imán se queda
  pegado a ellas). La cama de acero lo sujeta: no hace falta pegamento.
- Pasar una regla por encima: no debe tropezar con ningún imán.
- No tocar la boquilla (~220 °C).
- **Reanudar** desde la pantalla de la impresora o desde la app.

## Al terminar

- Esperar 5–10 min a que baje la cama y despegar flexionando la placa.
- Probar en la nevera. Si alguna resbala: bajar `FLOOR` a 0,4 en `magnetic/constants.py` y regenerar.
