# Guion de impresión — números y símbolos magnéticos (v3)

Para la sesión con la Bambu Lab. Claude dirige y Santi ejecuta los pasos físicos.

## Piezas
| Pieza | Archivos | Color | Imanes |
|---|---|---|---|
| 1 | `uno_AZUL.stl` | PLA azul entero | 2 |
| + | `mas_base_NEGRO.stl` + `mas_ribete_AZUL.stl` | base negra, ribete azul arriba | 2 |
| = | `igual_base_NEGRO.stl` + `igual_ribete_AZUL.stl` | base negra, ribete azul arriba | 2 |

- Grosor 4,6 mm. Imán: Ø10 × 1,5 mm (medido); hueco Ø10,3 × 1,8 mm.
- Cavidad cerrada a 0,6–2,4 mm. El imán queda dentro y no se ve.

## Impresora
- Impresora: la de juguetes, P1S `thorpedo-p1s` (serie `01P00A460501393`). AMS: hueco 1 PLA Pure azul, hueco 2 PLA Pure negro, así que el cambio de color es automático.

## Placas
- **Placa A (+ y =):** empieza en negro. **Pausa** antes de la capa que empieza en 2,4 mm (en el deslizador: 2,6 mm, capa 13). **Cambio a azul automático** a 3,4 mm (AMS). 4 imanes.
- **Placa B (1):** todo azul. **Pausa** en la misma capa. 2 imanes.
- Perfil: capa de 0,2 mm (la pausa depende de esto). Piezas con la cara bonita hacia arriba, tal como vienen.

## En Bambu Studio
1. Importar `mas_base_NEGRO.stl` y `mas_ribete_AZUL.stl` a la vez → "¿un objeto con varias partes?" → **Sí**. Igual con el `=`.
2. Asignar: base = negro, ribete = azul.
3. Laminar → en la vista previa, ir a la última capa con los huecos abiertos (2,4 mm) → clic derecho en la siguiente (2,6 mm) → **Añadir pausa**.
4. Comprobar en la vista previa: hasta 3,4 todo negro y desde ahí solo el ribete en azul.
5. Enviar.

## Durante la pausa (lo importante)
- La impresora **se para sola** por el G-code. No hace falta pararla a mano.
- **NO se espera a que enfríe y NO se despega la pieza.** Si se mueve, la siguiente capa sale desplazada y se pierde la pieza. La cama tiene que seguir caliente para que la pieza siga pegada.
- Meter un imán en cada hueco, con pinzas de plástico o con los dedos. No usar pinzas metálicas, porque el imán se pega a ellas.
- La cama de acero sujeta el imán, así que no hace falta pegamento.
- Comprobar que ningún imán sobresale del hueco: pasar una regla por encima, que no debe tropezar.
- No tocar la boquilla (~220 °C). La cama está a ~55–65 °C: caliente, pero no quema.
- **Reanudar** desde la pantalla de la impresora o desde la app.

## Al terminar
- Ahora sí: esperar a que la cama baje de temperatura (5–10 min) y despegar flexionando la placa.
- Probar en el armario. Si resbala: bajar `SUELO` a 0,4 en `imanes.py` o usar un imán más grueso.

## Pendiente
- Resto de cifras (0, 2–9) y el menos.
