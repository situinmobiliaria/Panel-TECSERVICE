# Botón «Generar PowerPoint»

El botón del encabezado del panel actualiza una **copia** de la presentación del
comité (`20261123 TECSERVICE 1.pptx`) con los datos del panel y la descarga como
`AAAAMMDD TECSERVICE.pptx`, donde AAAAMMDD es la fecha del comité. La plantilla nunca se modifica.

## Uso

1. Abrir el panel (ya actualizado con `extractor.py` + `build.ps1`) y pulsar **Generar PowerPoint**.
2. Revisar la fecha del comité, que va en la portada y en el nombre del archivo. Por defecto es el lunes siguiente a la fecha de los datos.
3. Pulsar **Generar PowerPoint**. Tarda unos 6 minutos: el panel exporta cada tarjeta igual que con su botón Exportar. Mientras tanto no hay que cambiar de pestaña.
4. Se descarga el `.pptx`. En la ventana queda un resumen y el botón **Descargar informe (.txt)**, que lista:
   - cada cifra que cambió (valor anterior → nuevo);
   - cada elemento marcado en rojo y por qué;
   - las imágenes que se achicaron dentro de su marco;
   - los avisos.

La plantilla se busca junto a `index.html` (en GitHub Pages tiene que estar
publicada en la misma carpeta). Si el panel se abre desde el disco, el navegador
no deja leerla: hay que usar «elegir otra…» y seleccionar el archivo.

## Qué hace con la presentación

- **No reconstruye nada.** Abre la plantilla y modifica sólo lo que cambió. El orden y la cantidad de slides, las posiciones, las tipografías, los colores y las formas quedan como estaban.
- **Imágenes:** cambia el contenido de la misma imagen (misma forma y mismo marco) y repite el recorte que tenía: el encabezado «TECSERVICE — …» y la nota al pie quedan fuera, igual que antes. El recorte se mide en px del panel, tomando como referencia la línea azul que cierra el encabezado del exportable. Si la tarjeta trae más o menos filas que la vez anterior, la imagen se achica dentro de su marco (arriba y al centro) en vez de deformarse o perder filas; el informe lo indica.
- **Bullets:** cambia sólo las cifras y las palabras que dependen del signo (sobre/bajo, superior/inferior, superando/bajo). Lo hace dentro de los mismos tramos de texto, así que la redacción, las viñetas, las negritas y los colores se mantienen. Una cifra que no cambió no se toca aunque esté escrita con otro formato.
  - Cuando una frase nombra un ranking («los 3 principales…»), los nombres salen del dato.
  - Cuando nombra clientes puntuales, se mantienen esos clientes y sólo se actualizan sus cifras.
- **Visitas Realizadas y Programadas:** una slide por cada parte que entrega el exportable semanal del panel. Si hay más partes que slides en la plantilla, duplica la última; si hay menos, elimina las que sobran. Si una sección no tiene visitas, no deja slides vacías.
- **Cuadrado rojo:** una figura roja (editable, encima del elemento) marca lo que hay que revisar a mano: lo que no sale del panel, frases sin regla automática y cifras que no se pudieron calcular. Su texto alternativo dice el motivo. Las slides fijas (agenda, organización, procesos) no se marcan.

## Archivos

| Archivo | Qué es |
|---|---|
| `src/ppt_config.js` | El mapeo por slide. Por cada slide: id interno (sldId), título para verificar, imágenes y el exportable del panel que va en cada una (con el estado en que se exporta: filtros, filas desplegadas, región), reglas de bullets y elementos manuales. Al final, las dos secciones de visitas. |
| `src/ppt_reglas.js` | Las cifras (leídas de las mismas tablas que salen en la imagen) y la redacción de cada bullet como patrón. |
| `src/hoja_ppt.js` | El motor: captura, edición del .pptx (JSZip), marcas rojas, duplicar y eliminar slides, ventana del botón. |

Para cambiar la plantilla: poner el nuevo `.pptx` junto a `index.html`, cambiar
`plantilla` en `ppt_config.js` y revisar que los `id` de slide y de imagen sigan
calzando. Una slide cuyo título no calza no se toca y queda marcada; el informe lo dice.

Si una frase se reescribe en el deck, hay que ajustar su patrón en `ppt_reglas.js`. Mientras no se ajuste, la frase queda como está y marcada en rojo.

## Mapeo por slide (plantilla del 23-11-2026)

A = automático · M = manual (cuadrado rojo) · F = fijo (no se toca)

| Slide | Contenido | Imagen (exportable del panel) | Textos |
|---|---|---|---|
| 1 | Portada | — | A: fecha del comité |
| 2–3 | Status pendientes | — | M |
| 4–6, 18, 25, 33, 39, 42, 46–47, 49, 76, 86 | Agenda y separadores | — | F |
| 7 | Resultado semana | Análisis de Facturación (`rs-anal-pdf`) | A: título (n° de semana y mes) y 4 bullets |
| 8 | Garantías vigentes | Contratos en Garantía (`vg-gar-pdf-btn`) | A: 6 bullets |
| 9 | Garantías por línea | `vg-garl-pdf` | A: 6 bullets |
| 10 | Brechas de facturación | Resumen de brechas (`br-res-pdf`) | A: 3 cajas |
| 11 | Sin stock bruto | Brecha por cliente (`br-cli-pdf`) | A: 6 bullets |
| 12 | Sin stock neto | Qué comprar, con «sólo compra pendiente» (`br-cmp-pdf`) | — |
| 13–14 | Iniciativas y ventas por SKU | — | F |
| 15–17 | Análisis de repuestos por SKU | — | M (no está en el panel) |
| 19, 21, 23 | EERR, EERR Limpio, EERR Directorio (cierre) | Resumen de cada EERR | A: título (mes de cierre) y 5 bullets. Slide 21: el párrafo «Costo de ventas neto de garantías» es M |
| 20, 22, 24 | EERR mensualizados | Exportar de cada EERR | — |
| 26 | Equipos detenidos | Flujo (`cas-flujo-pdf`) | A: 10 bullets (rankings de clientes y equipos) |
| 27, 28, 31 | Por equipo, por marca, resumen de casos | `cas-eq-pdf`, `cas-marca-pdf`, `cas-res-pdf` | — |
| 29 | Por cliente | `cas-cli-pdf` | A: 5 bullets; el número suelto «401» es M |
| 30 | Casos críticos | — | M (tabla y resumen escritos a mano) |
| 32 | Fill Rate | `cr-fr-pdf`, objetivo 99 % | F |
| 34 | Composición de facturación | Facturación por tipo de cliente, con Perdidos desplegado (`pf-comp-exp`) | A: 6 bullets |
| 35 | Contratos por línea | Resumen por línea y Margen Neto (`pf-lin-pdf-btn`) | A: 6 bullets |
| 36 | Horizonte 90 días | Vencimientos, página 90 días (`hz-pdf-btn`) | A: 4 bullets |
| 37–38, 41 | Detalle 90 días, perdidos, detractores | — | M |
| 40 | Satisfacción | `sat-pdf-btn` | — |
| 43 | Prospectos BI | Indicadores y mapa por línea (`pb-kpi-pdf`, `pb-heat-pdf`) | A: 7 bullets |
| 44–45 | BI a renovar por región | `pb-reg-pdf`, mapa por región | — |
| 48, 50, 52–53, 55–58, 60–64 | Plan por región, Plan RM y Valparaíso (tablas del Excel, capturas, avance Top 10) | — | M |
| 51 | Matriz de prospección | Gráfico de la matriz | F |
| 54, 59 | Valparaíso / RM | Curva de concentración por región (`bi-cv-pdf`) | M: cajas de potencial por grupo |
| 65–67 | Visitas programadas 15 días, seguimiento | `vp-prog-exp`, `vp-dest-exp`, `vp-grp-exp`, `vp-eje-exp`, `vp-evo-exp` | — |
| 68 | Comentarios de visitas | Principales hallazgos (`vh-exp`) | A: 3 bullets |
| **69…** | **Visitas Realizadas** | Exportable semanal, una slide por parte | — |
| **…** | **Visitas Programadas** | Exportable semanal, una slide por parte | — |
| 73 | Mapa de visitas programadas | `vp-prog-mapa-exp` | — |
| 74–75, 84–85 | Agenda de ejecutivos, segmentación, status plan de carrera | — | M |
| 91 | PPTO 2027 Top clientes | `p27-top-pdf` | A: 4 bullets |
| 92 | PPTO 2027 Tipo de contratos | `p27-prog-pdf` | A: 5 bullets |
| 93 | EERR Real vs PPTO | `p27-comp-pdf` | — |
| resto | Organización, procesos, anexos | — | F |
