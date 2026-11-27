// ═══════════════════════════════════════════════════════════════
// ppt_config.js — Mapeo del PowerPoint del Comité TECSERVICE con el panel
// Depende de: nada (lo lee hoja_ppt.js)
//
// Este archivo es la «configuración reutilizable» del botón Generar
// PowerPoint: dice, slide por slide, qué se actualiza solo y de dónde sale.
// Si cambia la plantilla, se ajusta aquí; el motor (hoja_ppt.js) no se toca.
//
//  · Cada slide se identifica por su sldId (id interno de PowerPoint, estable
//    aunque se muevan o agreguen slides) y se verifica con el título.
//  · Cada imagen se identifica por el id de la forma (cNvPr id) dentro de la
//    slide. La posición, el tamaño y el recorte NO se guardan aquí: se leen de
//    la plantilla en cada generación, para que el encuadre sea siempre el que
//    tiene el deck.
//  · Los bullets se reconocen con una expresión regular sobre la redacción
//    del deck. Lo único que se reemplaza son los grupos con nombre (?<x>…);
//    el resto de la frase queda tal cual. Las reglas están en PPT_REGLAS
//    (hoja_ppt_reglas.js).
// ═══════════════════════════════════════════════════════════════

window.PPT_CONFIG = {
  // Plantilla: se busca junto a index.html; si no se puede leer (archivo
  // abierto desde el disco), el panel pide elegirla.
  plantilla: '20261123 TECSERVICE 1.pptx',
  // Nombre del deck generado (AAAAMMDD = fecha del comité elegida al generar).
  salida: 'AAAAMMDD TECSERVICE.pptx',

  // ── Exportables del panel ──────────────────────────────────────
  // btn: botón «Exportar» de la tarjeta (se pulsa tal cual) · fn: función a
  // llamar en vez de un botón · antes/despues: estado de la tarjeta al
  // exportar y vuelta al estado normal · pagina: cuál de las imágenes que
  // entrega el botón va en el deck (los PDF de varias páginas entregan una
  // por página) · todas: el exportable entrega un número variable de partes
  // y van todas (Visitas realizadas / programadas) · anchoPx: ancho en px de
  // la tarjeta al exportar (gráficos que toman el ancho de la pantalla)
  // · leer: bloques cuyo texto y tablas se leen justo después de exportar,
  // en el mismo estado, para las cifras de los bullets.
  capturas: {
    analisis_fac:   { btn: 'rs-anal-pdf', leer: ['rs-anal-card', 'rs-sem-card'] },
    garantias:      { btn: 'vg-gar-pdf-btn', leer: ['vg-gar-tabla'] },
    garantias_lin:  { btn: 'vg-garl-pdf', leer: ['vg-garl-tabla'] },
    brechas:        { btn: 'br-res-pdf', leer: ['br-resumen'] },
    brecha_cli:     { btn: 'br-cli-pdf', leer: ['br-st-cli'] },
    // El neto: sólo los SKU que todavía hay que comprar.
    que_comprar:    { btn: 'br-cmp-pdf', antes: 'soloComprar', despues: 'todoComprar' },
    eerr_res:       { btn: 'eerr-pdf-res-btn', leer: ['eerr-table'] },
    eerr_mens:      { btn: 'eerr-pdf-btn' },
    eerr_lim_res:   { btn: 'eerr-limpio-res-btn', leer: ['eerr-limpio-table'] },
    eerr_lim_mens:  { btn: 'eerr-limpio-pdf-btn' },
    eerr_dir_res:   { btn: 'edir-res-btn', vista: 'eerrdir', leer: ['edir-table'] },
    eerr_dir_mens:  { btn: 'edir-pdf-btn', vista: 'eerrdir' },
    casos_flujo:    { btn: 'cas-flujo-pdf', vista: 'casos', leer: ['cas-flujo'] },
    casos_equipo:   { btn: 'cas-eq-pdf', vista: 'casos', leer: ['cas-eq-tabla'] },
    casos_marca:    { btn: 'cas-marca-pdf', vista: 'casos', leer: ['cas-marca-tabla'] },
    casos_cliente:  { btn: 'cas-cli-pdf', vista: 'casos', leer: ['cas-cli-tabla'] },
    casos_resumen:  { btn: 'cas-res-pdf', vista: 'casos' },
    fill_rate:      { btn: 'cr-fr-pdf', vista: 'clirel', antes: 'fill99', despues: 'fill80' },
    // Fila «Perdidos (sin facturación actual)» desplegada con sus clientes.
    fac_tipo_cli:   { btn: 'pf-comp-exp', vista: 'panelfact', antes: 'perdidosAbiertos', despues: 'perdidosCerrados', leer: ['pf-comp-tabla'] },
    lin_negocio:    { btn: 'pf-lin-pdf-btn', vista: 'panelfact', leer: ['pf-lin-res'] },
    lin_margen_neto:{ btn: 'pf-lin-pdf-btn', vista: 'panelfact', antes: 'margenNeto', despues: 'margenNetoFuera', leer: ['pf-lin-res'] },
    venc_90:        { btn: 'hz-pdf-btn', pagina: 2 },
    satisfaccion:   { btn: 'sat-pdf-btn', pagina: 1 },
    bi_kpi:         { btn: 'pb-kpi-pdf', vista: 'prospbi', leer: ['pb-kpi'] },
    bi_heat_linea:  { btn: 'pb-heat-pdf', vista: 'prospbi', antes: 'heatLinea', leer: ['pb-heat'] },
    bi_region:      { btn: 'pb-reg-pdf', vista: 'prospbi' },
    bi_heat_region: { btn: 'pb-heat-pdf', vista: 'prospbi', antes: 'heatRegion', despues: 'heatLinea' },
    matriz:         { fn: 'exportarMatriz', vista: 'base' },
    conc_valpo:     { btn: 'bi-cv-pdf', vista: 'base', antes: 'curvaValpo', despues: 'curvaTodas', anchoPx: 2508, tarjeta: 'bi-cv-card' },
    conc_rm:        { btn: 'bi-cv-pdf', vista: 'base', antes: 'curvaRM', despues: 'curvaTodas', anchoPx: 1889, tarjeta: 'bi-cv-card' },
    visitas_prog15: { btn: 'vp-prog-exp', vista: 'visitas' },
    visitas_dest:   { btn: 'vp-dest-exp', vista: 'visitas' },
    visitas_grupo:  { btn: 'vp-grp-exp', vista: 'visitas' },
    visitas_eje:    { btn: 'vp-eje-exp', vista: 'visitas' },
    visitas_mes:    { btn: 'vp-evo-exp', vista: 'visitas' },
    visitas_hallazgos: { btn: 'vh-exp', vista: 'visitas', leer: ['vh-box'] },
    visitas_real:   { fn: 'visitasRealizadas', vista: 'visitas', todas: true },
    visitas_prog:   { fn: 'visitasProgramadas', vista: 'visitas', todas: true },
    visitas_mapa:   { btn: 'vp-prog-mapa-exp', vista: 'visitas' },
    p27_top:        { btn: 'p27-top-pdf', vista: 'ppto27', leer: ['p27-card-top'] },
    p27_prog:       { btn: 'p27-prog-pdf', vista: 'ppto27', leer: ['p27-card-prog'] },
    p27_comp:       { btn: 'p27-comp-pdf', vista: 'ppto27', antes: 'compTodos', despues: 'compComoEstaba' },
  },

  // ── Slides ──────────────────────────────────────────────────────
  // n: posición en la plantilla (sólo referencia) · id: sldId · titulo: para
  // verificar que la slide es la correcta.
  // imagenes: [{ pic: id de la forma, cap: exportable, ocultas: [ids de
  //   imágenes viejas tapadas por esta, que se eliminan] }]
  // reglas: clave en PPT_REGLAS con los bullets y el título de la slide.
  // manual: elementos que no salen del panel → cuadrado rojo. forma: id de
  //   la forma (o 'slide' para la slide completa) · motivo: queda en el informe.
  // Las slides que no aparecen aquí son fijas (agenda, organización,
  // procesos…) y no se tocan.
  slides: [
    { n: 1, id: 256, titulo: 'Comité TECSERVICE', reglas: 'portada' },
    { n: 2, id: 361, titulo: 'Status Pendientes (1/2)',
      manual: [{ forma: 'slide', motivo: 'Status de pendientes: se actualiza a mano' }] },
    { n: 3, id: 362, titulo: 'Status Pendientes (2/2)',
      manual: [{ forma: 'slide', motivo: 'Status de pendientes: se actualiza a mano' }] },
    { n: 7, id: 419, titulo: 'Resultado', imagenes: [{ pic: 4, cap: 'analisis_fac' }], reglas: 's_facturacion' },
    { n: 8, id: 397, titulo: 'Desglose Garantías Vigentes', imagenes: [{ pic: 4, cap: 'garantias' }], reglas: 's_garantias' },
    { n: 9, id: 398, titulo: 'Agrupación por Línea de Negocio', imagenes: [{ pic: 3, cap: 'garantias_lin' }], reglas: 's_garantias_lin' },
    { n: 10, id: 404, titulo: 'Brechas de Facturación', imagenes: [{ pic: 6, cap: 'brechas' }], reglas: 's_brechas' },
    { n: 11, id: 399, titulo: 'Pendientes Bruto', imagenes: [{ pic: 3, cap: 'brecha_cli' }], reglas: 's_stock' },
    { n: 12, id: 266, titulo: 'Pendientes Neto', imagenes: [{ pic: 4, cap: 'que_comprar' }] },
    { n: 13, id: 4600, titulo: 'Iniciativas para reducir la brecha sin stock' },
    { n: 15, id: 4604, titulo: 'SKU explican', manual: [{ forma: 'slide', motivo: 'Análisis de venta por SKU: no está en el panel' }] },
    { n: 16, id: 4611, titulo: 'clientes Steelco y Pentax', manual: [{ forma: 'slide', motivo: 'Análisis de penetración de repuestos: no está en el panel' }] },
    { n: 17, id: 4610, titulo: 'no compran repuestos', manual: [{ forma: 'slide', motivo: 'Análisis de clientes sin compra de repuestos: no está en el panel' }] },
    { n: 19, id: 268, titulo: 'EERR TECSERVICE Cierre', imagenes: [{ pic: 3, cap: 'eerr_res' }], reglas: 's_eerr' },
    { n: 20, id: 269, titulo: 'EERR Mensualizado', imagenes: [{ pic: 3, cap: 'eerr_mens' }] },
    { n: 21, id: 413, titulo: 'EERR Limpio TECSERVICE Cierre', imagenes: [{ pic: 4, cap: 'eerr_lim_res' }], reglas: 's_eerr_limpio' },
    { n: 22, id: 348, titulo: 'EERR Limpio Mensualizado', imagenes: [{ pic: 3, cap: 'eerr_lim_mens' }] },
    { n: 23, id: 423, titulo: 'EERR Directorio TECSERVICE Cierre', imagenes: [{ pic: 4, cap: 'eerr_dir_res' }], reglas: 's_eerr_dir' },
    { n: 24, id: 422, titulo: 'EERR Directorio Mensualizado', imagenes: [{ pic: 4, cap: 'eerr_dir_mens' }] },
    { n: 26, id: 402, titulo: '# Equipos Detenidos', imagenes: [{ pic: 3, cap: 'casos_flujo' }], reglas: 's_casos' },
    { n: 27, id: 272, titulo: 'Por Equipo', imagenes: [{ pic: 3, cap: 'casos_equipo' }] },
    { n: 28, id: 273, titulo: 'Por Marca', imagenes: [{ pic: 4, cap: 'casos_marca' }] },
    { n: 29, id: 405, titulo: 'Por Cliente', imagenes: [{ pic: 4, cap: 'casos_cliente' }], reglas: 's_casos_cliente',
      manual: [{ forma: 341, motivo: 'Número suelto («401») sobre la imagen: revisar si corresponde' }] },
    { n: 30, id: 4594, titulo: 'Casos Críticos',
      manual: [{ forma: 350, motivo: 'Tabla de casos críticos: estados, acciones y comentarios se escriben a mano' },
               { forma: 349, motivo: 'Resumen de casos críticos y casos solucionados en la semana: a mano' }] },
    { n: 31, id: 276, titulo: '# Equipos Detenidos', imagenes: [{ pic: 4, cap: 'casos_resumen' }] },
    { n: 32, id: 277, titulo: 'Fill Rate', imagenes: [{ pic: 3, cap: 'fill_rate', ocultas: [4] }] },
    { n: 34, id: 407, titulo: 'Composición de Facturación', imagenes: [{ pic: 3, cap: 'fac_tipo_cli' }], reglas: 's_composicion' },
    { n: 35, id: 4572, titulo: 'Composición de Contratos', imagenes: [{ pic: 4, cap: 'lin_negocio' }, { pic: 8, cap: 'lin_margen_neto' }], reglas: 's_lineas' },
    { n: 36, id: 400, titulo: 'Horizonte 90 días', imagenes: [{ pic: 4, cap: 'venc_90' }], reglas: 's_vencimientos' },
    { n: 37, id: 280, titulo: 'Update Contratos – Horizonte 90 días',
      manual: [{ forma: 'slide', motivo: 'Detalle de contratos a 90 días: clasificación y comentarios escritos por el usuario' }] },
    { n: 38, id: 281, titulo: 'Contratos Perdidos',
      manual: [{ forma: 'slide', motivo: 'Contratos perdidos: comentarios y razón de pérdida escritos a mano' }] },
    { n: 40, id: 283, titulo: 'Encuesta de Satisfacción', imagenes: [{ pic: 4, cap: 'satisfaccion', ocultas: [5] }] },
    { n: 41, id: 4573, titulo: 'Detractores', manual: [{ forma: 'slide', motivo: 'Plan por detractor: responsables, planes y fechas escritos a mano' }] },
    { n: 43, id: 401, titulo: 'Prospectos Clientes', imagenes: [{ pic: 4, cap: 'bi_kpi' }, { pic: 6, cap: 'bi_heat_linea' }], reglas: 's_bi' },
    { n: 44, id: 287, titulo: 'Base Instalada a Renovar por Región', imagenes: [{ pic: 3, cap: 'bi_region' }] },
    { n: 45, id: 288, titulo: 'Base Instalada a Renovar por Región', imagenes: [{ pic: 4, cap: 'bi_heat_region' }] },
    { n: 48, id: 414, titulo: 'Bío Bio', manual: [{ forma: 'slide', motivo: 'Plan Bío Bío: tabla y bullets desde Clientes_puntuales, fuera del panel' }] },
    { n: 50, id: 290, titulo: 'Plan de Acción Para Clientes por Región',
      manual: [{ forma: 'slide', motivo: 'Tabla de status y potencial por región: se copia del Excel' }] },
    { n: 51, id: 291, titulo: 'Considerando Antigüedad', imagenes: [{ pic: 4, cap: 'matriz' }] },
    { n: 52, id: 292, titulo: 'Plan Clientes Foco', manual: [{ forma: 'slide', motivo: 'Tabla consolidada del Plan de Visitas: se copia del Excel' }] },
    { n: 53, id: 318, titulo: 'Plan RM y Valparaíso', manual: [{ forma: 'slide', motivo: 'Cajas de potencial y n° de clientes por grupo: a mano' }] },
    { n: 54, id: 319, titulo: 'Valparaíso', imagenes: [{ pic: 6, cap: 'conc_valpo' }],
      manual: [{ forma: 51, motivo: 'Potencial y clientes del Grupo 1' }, { forma: 53, motivo: 'Potencial y clientes del Grupo 2' },
               { forma: 55, motivo: 'Potencial y clientes del Grupo 3' }, { forma: 8, motivo: 'Potencial total y clientes' },
               { forma: 20, motivo: 'Resumen de la región' }] },
    { n: 55, id: 320, titulo: 'Valparaíso Grupo 1', manual: [{ forma: 'slide', motivo: 'Tabla Grupo 1: se copia del Excel de la Matriz' }] },
    { n: 56, id: 321, titulo: 'Valparaíso Grupo 2', manual: [{ forma: 'slide', motivo: 'Tabla Grupo 2: se copia del Excel del Plan RM' }] },
    { n: 57, id: 322, titulo: 'Valparaíso Grupo 3', manual: [{ forma: 'slide', motivo: 'Capturas de mapa y agenda del Plan RM' }] },
    { n: 58, id: 4574, titulo: 'Avance Clientes TOP 10 – Región de Valparaíso', manual: [{ forma: 'slide', motivo: 'Avance Top 10 Valparaíso: resultados escritos a mano' }] },
    { n: 59, id: 323, titulo: 'Región Metropolitana', imagenes: [{ pic: 9, cap: 'conc_rm' }],
      manual: [{ forma: 3, motivo: 'Potencial y clientes del Grupo 1' }, { forma: 5, motivo: 'Potencial y clientes del Grupo 2' },
               { forma: 7, motivo: 'Potencial y clientes del Grupo 3' }, { forma: 8, motivo: 'Potencial total y clientes' },
               { forma: 20, motivo: 'Resumen de la región' }] },
    { n: 60, id: 324, titulo: 'Metropolitana Grupo 1', manual: [{ forma: 'slide', motivo: 'Tabla Grupo 1: se copia del Excel de la Matriz' }] },
    { n: 61, id: 4575, titulo: 'Metropolitana Grupo 2', manual: [{ forma: 'slide', motivo: 'Tabla Grupo 2: se copia del Excel del Plan RM' }] },
    { n: 62, id: 326, titulo: 'Metropolitana Grupo 3', manual: [{ forma: 'slide', motivo: 'Capturas de mapa y agenda del Plan RM' }] },
    { n: 63, id: 4576, titulo: 'Avance Clientes TOP 10 – Región Metropolitana', manual: [{ forma: 'slide', motivo: 'Avance Top 10 RM: resultados escritos a mano' }] },
    { n: 64, id: 338, titulo: 'Plan RM y Valparaíso', manual: [{ forma: 'slide', motivo: 'Capturas de mapa y agenda del Plan RM' }] },
    { n: 65, id: 346, titulo: 'Visitas Programadas', imagenes: [{ pic: 3, cap: 'visitas_prog15' }] },
    { n: 66, id: 4577, titulo: 'Seguimiento Visitas', imagenes: [{ pic: 3, cap: 'visitas_dest' }, { pic: 6, cap: 'visitas_grupo' }] },
    { n: 67, id: 4578, titulo: 'Seguimiento Visitas', imagenes: [{ pic: 3, cap: 'visitas_eje' }, { pic: 5, cap: 'visitas_mes' }] },
    { n: 68, id: 420, titulo: 'Comentarios Visitas', imagenes: [{ pic: 4, cap: 'visitas_hallazgos' }], reglas: 's_hallazgos' },
    { n: 73, id: 350, titulo: 'Visitas Programadas Mapa', imagenes: [{ pic: 4, cap: 'visitas_mapa' }] },
    { n: 74, id: 4585, titulo: 'Agenda de Ejecutivos', manual: [{ forma: 'slide', motivo: 'Propuesta de agenda de ejecutivos: a mano' }] },
    { n: 75, id: 4586, titulo: 'Segmentación de Cartera por Región', manual: [{ forma: 'slide', motivo: 'Segmentación de cartera: imagen fuera del panel' }] },
    { n: 84, id: 4588, titulo: 'Status de Cada Técnico', manual: [{ forma: 'slide', motivo: 'Status del plan de carrera: a mano' }] },
    { n: 85, id: 4589, titulo: 'Status de Cada Ingeniero', manual: [{ forma: 'slide', motivo: 'Status del plan de carrera: a mano' }] },
    { n: 91, id: 4569, titulo: 'Top Clientes', imagenes: [{ pic: 8, cap: 'p27_top' }], reglas: 's_p27_top' },
    { n: 92, id: 4570, titulo: 'Tipo de Contratos', imagenes: [{ pic: 8, cap: 'p27_prog' }], reglas: 's_p27_prog' },
    { n: 93, id: 4571, titulo: 'EERR Real vs PPTO', imagenes: [{ pic: 8, cap: 'p27_comp' }] },
  ],

  // ── Secciones con número variable de slides ─────────────────────
  // Una slide por cada parte que entrega el exportable. Las slides de la
  // plantilla se usan en orden; si faltan se duplica la última, si sobran se
  // eliminan. pic: imagen que recibe la parte; ocultas: imágenes viejas
  // tapadas por ella, que se eliminan.
  secciones: [
    { nombre: 'Visitas Realizadas', cap: 'visitas_real', slides: [4579, 4580, 4581], pic: { 4579: 20, 4580: 10, 4581: 10 },
      titulo: 'Visitas Realizadas' },
    { nombre: 'Visitas Programadas', cap: 'visitas_prog', slides: [4583], pic: { 4583: 10 }, ocultas: { 4583: [20] },
      titulo: 'Visitas Programadas' },
  ],
};
