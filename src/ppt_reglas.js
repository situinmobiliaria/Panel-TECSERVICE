// ═══════════════════════════════════════════════════════════════
// ppt_reglas.js — Cifras y bullets del PowerPoint del comité
// Depende de: APP_DATA, DATA, ALERTA_DATA (datos del panel) y de las tablas
//   que hoja_ppt.js lee de cada tarjeta justo después de exportarla.
//
// pptHechos(capturas, opciones) arma H: las cifras que usan los bullets,
// leídas de las mismas tablas que salen en las imágenes (así el texto calza
// siempre con la imagen pegada al lado).
//
// PPT_REGLAS[clave] = { titulo, bullets, fijos, manuales }
//   bullets: [{ re, g: { grupo: H => valor }, lista }]
//     re es la redacción del deck como expresión regular. SÓLO los grupos con
//     nombre que aparecen en g se reemplazan; todo lo demás queda como está
//     escrito. Abreviaturas usables dentro de re (se expanden al cargar):
//       MMR  MM$1.923,4 / -MM$136,1      PCT  88,2% / +3,2%
//       NUM  12.557 / 6,8                NOM  un nombre en un ranking
//     lista: los párrafos que calzan con la regla son ítems sucesivos de un
//     ranking (el 1º, el 2º…); el índice llega como segundo argumento.
//     verificar(H): una frase sin cifras que depende de los datos («X
//     concentra la mayor parte…»); si deja de ser cierta, se marca en rojo.
//   fijos: frases sin datos que no se tocan ni se marcan.
//   manuales: frases con datos que no salen del panel: se marcan en rojo.
//   Un párrafo de una caja con reglas que no calza con nada también se marca.
// ═══════════════════════════════════════════════════════════════

(function () {
  'use strict';

  // ── Formatos (los del deck) ────────────────────────────────────
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MESES_ABR = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

  function nfmt(v, dec) {
    dec = dec || 0;
    const s = Math.abs(v).toFixed(dec);
    const [e, f] = s.split('.');
    const out = e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (f ? ',' + f : '');
    return (v < 0 && parseFloat(s) !== 0 ? '-' : '') + out;
  }
  const MM = (v, dec) => { dec = dec == null ? 1 : dec; const s = 'MM$' + nfmt(Math.abs(v), dec); return v < 0 && +Math.abs(v).toFixed(dec) !== 0 ? '-' + s : s; };
  const P = (v, dec, signo) => { dec = dec == null ? 1 : dec; const s = nfmt(dec === 0 ? Math.round(v) : v, dec); return (signo && v > 0 ? '+' : '') + s + '%'; };
  const N = v => { if (v == null || !isFinite(v)) throw new Error('cifra no disponible'); return nfmt(Math.round(v), 0); };

  // 'MM$1.923,4' · 'MM$-23,0' · '$8.438.613' · '89,5%' · '12.557' · '—' → número
  function num(s) {
    if (s == null) return 0;
    const t = String(s).replace(/[−–]/g, '-');
    const neg = /^\s*-|MM\$\s*-|\(-/.test(t);
    const d = t.replace(/[^\d,.]/g, '');
    if (!d || d === ',' || d === '.') return 0;
    const v = parseFloat(d.replace(/\./g, '').replace(',', '.'));
    return isNaN(v) ? 0 : (neg ? -v : v);
  }
  // Mismo número que muestra el panel en MM$ (para sumar con lo que se ve).
  const r1 = v => Math.round(v * 10) / 10;

  // ── Nombres ─────────────────────────────────────────────────────
  const norm = s => String(s || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const VACIAS = new Set(['DE', 'DEL', 'LA', 'LAS', 'LOS', 'EL', 'Y', 'E', 'EN', 'S', 'A', 'SA', 'SPA', 'LTDA', 'I']);
  const toks = s => new Set(norm(s).split(' ').filter(t => t.length > 1 && !VACIAS.has(t)));
  // Parecido entre dos nombres: 0 si no son el mismo cliente. Lo son si las
  // palabras del nombre corto están todas en el largo («Clínica Indisa» ⊂
  // «Instituto de Diagnóstico / Clínica Indisa»).
  function mismoCliente(a, b) {
    const A = toks(a), B = toks(b);
    if (!A.size || !B.size) return 0;
    const [c, l] = A.size <= B.size ? [A, B] : [B, A];
    for (const t of c) if (!l.has(t)) return 0;
    return c.size / l.size;
  }
  const MINUS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en', 'para', 'por']);
  const SIGLAS = { 'S.A.': 'S.A.', 'S.A': 'S.A.', SPA: 'SpA', LTDA: 'Ltda.', 'LTDA.': 'Ltda.', UC: 'UC', II: 'II', III: 'III', IV: 'IV', BI: 'BI',
    RM: 'RM', ST: 'ST', HP: 'HP', ISM: 'ISM', HUAP: 'HUAP', FACH: 'FACH', MMQ: 'MMQ', REAS: 'REAS', DDC: 'DDC', ACHS: 'ACHS', IST: 'IST', CESFAM: 'CESFAM' };
  // Nombre del Excel en mayúsculas → como se escribe en una frase.
  function bonito(n) {
    n = String(n || '').trim();
    if (n !== n.toUpperCase()) return n;
    return n.split(/\s+/).map((w, i) => {
      const u = w.toUpperCase();
      if (SIGLAS[u]) return SIGLAS[u];
      if (i && MINUS.has(w.toLowerCase())) return w.toLowerCase();
      if (u === 'DR' || u === 'DR.') return 'Dr.';
      return w.charAt(0) + w.slice(1).toLowerCase();
    }).join(' ');
  }
  // Si el cliente ya estaba escrito en la slide, se respeta cómo lo escribió el usuario.
  function nombre(raw, H) {
    const prev = (H && H._previos) || [];
    let mejor = null, pm = 0;
    prev.forEach(p => { const s = mismoCliente(raw, p); if (s > pm) { pm = s; mejor = p; } });
    return mejor || bonito(raw);
  }

  // ── Tablas leídas del panel ─────────────────────────────────────
  function tabla(cap, clave, id, i) {
    try { return cap.tablas[clave][id].tablas[i || 0] || []; } catch (e) { return []; }
  }
  function texto(cap, clave, id) {
    try { return cap.tablas[clave][id].texto || ''; } catch (e) { return ''; }
  }
  // Fila cuya primera celda empieza (o es) el texto dado.
  function fila(t, prefijo, exacto, minCeldas) {
    const p = norm(prefijo);
    return t.find(r => r && r.length >= (minCeldas || 2) && (exacto ? norm(r[0].replace(/^[▸▶▾►]\s*/, '')) === p : norm(r[0].replace(/^[▸▶▾►]\s*/, '')).indexOf(p) === 0)) || null;
  }
  // Índice de la columna cuyo encabezado contiene el texto dado (en la
  // primera fila que lo tenga).
  // Para encabezados se conservan $, % y Δ: «Δ PPTO ($)» no es «Δ PPTO (%)».
  const normCol = s => String(s || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[▼▲↓↑]/g, '').replace(/\s+/g, ' ').trim();
  function col(t, nombreCol, desde) {
    const norm = normCol;
    const p = norm(nombreCol);
    for (const r of t) {
      const k = r.findIndex((c, j) => j >= (desde || 0) && norm(c) === p);
      if (k >= 0) return k;
    }
    for (const r of t) {
      const k = r.findIndex((c, j) => j >= (desde || 0) && norm(c).indexOf(p) >= 0);
      if (k >= 0) return k;
    }
    throw new Error('no está la columna «' + nombreCol + '»');
  }
  const cuerpo = t => t.slice(1).filter(r => r && r.length > 2 && norm(r[0]).indexOf('TOTAL') !== 0);
  const necesito = (v, que) => { if (v == null) throw new Error('falta ' + que); return v; };

  // ════════════════════════════════════════════════════════════════
  // HECHOS
  // ════════════════════════════════════════════════════════════════
  window.pptHechos = function (cap, opts) {
    const A = window.APP_DATA || {};
    const hoy = A.hoy ? new Date(A.hoy + 'T12:00:00') : new Date();
    const H = { hoy: A.hoy, anio: hoy.getFullYear(), mes: hoy.getMonth(), dia: hoy.getDate(),
      fechaComite: opts && opts.fechaComite, _errores: {} };
    const bloques = { fac: hFacturacion, gar: hGarantias, br: hBrechas, stk: hStock, eerr: hEerr, cas: hCasos,
      cmp: hComposicion, lin: hLineas, vto: hVencimientos, bi: hBI, vh: hHallazgos, p27: hPpto27 };
    Object.keys(bloques).forEach(k => {
      try { H[k] = bloques[k](cap, A, H); } catch (e) { H._errores[k] = e.message; console.warn('pptHechos', k, e); }
    });
    return H;
  };

  function hFacturacion(cap) {
    const t = tabla(cap, 'analisis_fac', 'rs-anal-card'), s = tabla(cap, 'analisis_fac', 'rs-sem-card');
    const T = necesito(fila(t, 'Ingresos Totales'), 'Ingresos Totales'), ST = necesito(fila(t, 'Servicio Técnico'), 'Servicio Técnico'),
      TZ = necesito(fila(t, 'Trazabilidad'), 'Trazabilidad');
    const cY = col(t, 'TOTAL YTD'), cAA = col(t, 'Δ AA ($)'), cAAp = col(t, 'Δ AA (%)');
    const sST = necesito(fila(s, 'Servicio Técnico'), 'semanal ST'), sTZ = necesito(fila(s, 'Trazabilidad'), 'semanal Trazabilidad');
    const cP = col(s, 'Δ PPTO (%)');
    return { tot: num(T[cY]), st: num(ST[cY]), tz: num(TZ[cY]), var_aa: num(T[cAA]), var_aa_p: num(T[cAAp]),
      tz_dppto: num(sTZ[cP]), st_dppto: num(sST[cP]) };
  }

  function hGarantias(cap) {
    const t = tabla(cap, 'garantias', 'vg-gar-tabla');
    const tot = necesito(fila(t, 'TOTAL'), 'TOTAL de garantías');
    const filas = cuerpo(t);
    const cM = col(t, 'MONTO TOTAL'), cT = col(t, 'TÉRMINO');
    // La fila TOTAL junta celdas: sus montos son los primeros MM$ que trae.
    const mm = tot.filter(c => /MM\$/.test(c)).map(num);
    const montos = filas.map(r => num(r[cM])).sort((a, b) => b - a);
    const anios = filas.map(r => (String(r[cT]).match(/(\d{4})\s*$/) || [])[1]).filter(Boolean).map(Number);
    const g = { monto: mm[0], costo: mm[1], rem: mm[2], n: parseInt((tot[0].match(/(\d+)/) || [])[1], 10),
      top10: montos.slice(0, 10).reduce((a, b) => a + r1(b), 0), fin_max: Math.max.apply(null, anios) };
    const l = tabla(cap, 'garantias_lin', 'vg-garl-tabla');
    const c = { n: col(l, '# CONTRATOS'), costo: col(l, 'COSTO TOTAL'), rem: col(l, 'COSTO REMANENTE'), suma: col(l, 'SUMA TOTAL'),
      dias: col(l, 'PROMEDIO DÍAS RESTANTES'), cons: col(l, '% CONSUMIDO') };
    const lin = r => ({ nom: r[0], n: num(r[c.n]), costo: num(r[c.costo]), rem: num(r[c.rem]), suma: num(r[c.suma]), dias: num(r[c.dias]), cons: num(r[c.cons]) });
    g.lineas = cuerpo(l).map(lin);
    g.T = lin(necesito(fila(l, 'TOTAL'), 'TOTAL por línea'));
    g.L = {};
    g.lineas.forEach(x => { g.L[norm(x.nom)] = x; });
    return g;
  }

  function hBrechas(cap, A) {
    const O = A.br_oport || {}, C = A.br_contrato || {};
    const top = (O.por_cliente || []).slice(0, 2);
    const alerta = (window.ALERTA_DATA || []).slice().sort((a, b) => (b.total_gap || 0) - (a.total_gap || 0));
    return { op_total: (O.total || 0) / 1e6,
      op_top: top.map(c => ({ nom: c.k, mm: c.monto / 1e6, p: c.monto / O.total * 100 })),
      ct_n: C.n_clientes, ct_esp: (C.esperado || 0) / 1e6, ct_real: (C.real || 0) / 1e6, ct_gap: (C.total || 0) / 1e6,
      ct_top: alerta.slice(0, 5).map(a => ({ nom: a.cliente, esp: a.total_expected / 1e6, real: a.total_real / 1e6 })) };
  }

  // Brecha sin stock: totales, ranking de clientes y cobertura valorizada por
  // stock en bodega y back order, repartiendo el stock de cada SKU entre los
  // clientes que lo esperan de mayor a menor monto.
  function hStock(cap, A) {
    const B = necesito(A.br_stock, 'br_stock');
    const stock = {}, conocidos = new Set();
    Object.values((A.inv_ts || {}).data || {}).forEach(m => (m.items || []).forEach(it => { stock[it.sku] = (stock[it.sku] || 0) + it.st; conocidos.add(it.sku); }));
    const bo = Object.assign({}, A.back_order || {});
    const pares = {}, skuCli = {};
    B.items.forEach(it => {
      const k = it.cliente + '\u0001' + it.cod;
      const p = pares[k] || (pares[k] = { cli: it.cliente, sku: it.cod, q: 0, m: 0 });
      p.q += it.cant; p.m += it.monto;
      (skuCli[it.cliente] || (skuCli[it.cliente] = new Set())).add(it.cod);
    });
    const L = Object.values(pares).sort((a, b) => b.m - a.m);
    const tot = L.reduce((s, p) => s + p.m, 0) || 1;
    let cs = 0, cb = 0, resto = 0, nResto = 0, sinMaestro = 0;
    const st = Object.assign({}, stock), b = Object.assign({}, bo);
    L.forEach(p => {
      const a = Math.min(p.q, st[p.sku] || 0); st[p.sku] = (st[p.sku] || 0) - a;
      const bb = Math.min(p.q - a, b[p.sku] || 0); b[p.sku] = (b[p.sku] || 0) - bb;
      if (p.q) { cs += p.m * a / p.q; cb += p.m * bb / p.q; }
      const r = p.q - a - bb;
      if (r > 1e-9) { nResto++; resto += p.m * r / p.q; }
      if (!conocidos.has(p.sku)) sinMaestro++;
    });
    const rot = {};
    (B.por_rotacion || []).forEach(x => { rot[x.k] = x.pct_monto || 0; });
    const cl = B.por_cliente || [];
    const sum = n => cl.slice(0, n).reduce((s, c) => s + c.monto, 0) / 1e6;
    // Ranking de la slide de rotación: la tabla «Brecha por cliente» que va en su imagen.
    const t = tabla(cap, 'brecha_cli', 'br-st-cli');
    let bruto = null;
    if (t.length) {
      const cM = col(t, 'MONTO'), cS = col(t, 'SKU');
      bruto = cuerpo(t).filter(r => /\d/.test(r[cM] || '')).map(r => ({ nom: r[0].replace(/^[▶▸►]\s*/, ''), mm: num(r[cM]) / 1e6, sku: num(r[cS]) }));
    }
    return { total: B.total / 1e6, n_lineas: B.n, n_cli: B.n_clientes, n_sku: new Set(L.map(p => p.sku)).size, n_pares: L.length,
      top: cl.slice(0, 10).map(c => ({ nom: c.k, p: c.monto / tot * 100, sku: (skuCli[c.k] || new Set()).size, mm: c.monto / 1e6 })),
      top3: sum(3), top10: sum(10), bruto: bruto, cob_stock: cs / tot * 100, cob_bo: cb / tot * 100, resto: resto / 1e6, n_resto: nResto,
      sin_maestro: sinMaestro, rot_baja: rot['Baja Rotacion'] || 0, rot_media: rot['Mediana Rotacion'] || 0,
      rot_alta: rot['Alta Rotacion'] || 0, rot_sin: rot['Sin Rotacion'] || 0 };
  }

  // Acumulado del año de cada concepto del EERR (real, ppto, var, var%) y el
  // último mes cerrado, que es el «Cierre» del título.
  function hEerr(cap, A) {
    const out = {};
    // EERR Directorio: la hoja del Excel tal cual (APP_DATA.eerr_dir); el
    // acumulado es su bloque «Periodo Actual» y la variación % viene como fracción.
    const D = A.eerr_dir;
    if (D && D.filas && D.filas.length) {
      // Primero el rótulo exacto y después el que empieza igual («EBITDA» no es «EBITDA EMPRESA»).
      const f4 = (...lbls) => {
        let f = null;
        lbls.some(l => (f = D.filas.find(x => norm(x.lbl) === norm(l))));
        if (!f) lbls.some(l => (f = D.filas.find(x => norm(x.lbl).indexOf(norm(l)) === 0)));
        const a = f && f.a && f.a[0];
        return a ? [a[0], a[1], a[2], (a[3] || 0) * 100] : null;
      };
      out.dir = { ult_mes: (D.meses || [])[(D.n_cerrados || 1) - 1] || '', ing: f4('Ingresos de actividades ordinarias'),
        ebd: f4('EBITDA Directo', 'EBITDA'), ebi: f4('EBITDA Indirecto'), ebe: f4('EBITDA Empresa'),
        res: f4('Resultado del ejercicio', 'Resultado del ejercicio Empresa'), nop: f4('Resultado no operacional') };
    }
    [['eerr_res', 'eerr-table', 'eerr'], ['eerr_lim_res', 'eerr-limpio-table', 'limpio']].forEach(([k, id, n]) => {
      const t = tabla(cap, k, id);
      if (!t.length) return;
      const tot = pref => {
        const r = fila(t, pref, false, 5);
        return r ? [num(r[r.length - 4]), num(r[r.length - 3]), num(r[r.length - 2]), num(r[r.length - 1])] : null;
      };
      const meses = (t[0] || []).slice(1).filter(c => c && !/TOTAL|ACUM/i.test(c));
      out[n] = { ult_mes: meses[meses.length - 1] || '', ing: tot('Ingresos de actividades ordinarias'), ebd: tot('= EBITDA Directo'),
        ebi: tot('= EBITDA Indirecto'), ebe: tot('= EBITDA Empresa'), res: tot('= Resultado del ejercicio'), nop: tot('= Resultado no operacional') };
    });
    return out;
  }

  function hCasos(cap) {
    const m = tabla(cap, 'casos_marca', 'cas-marca-tabla');
    const tm = necesito(fila(m, 'TOTAL'), 'TOTAL por marca');
    const c = tabla(cap, 'casos_cliente', 'cas-cli-tabla');
    const clis = cuerpo(c);
    const sin = clis.find(r => /SIN CLIENTE/.test(norm(r[0])));
    const tc = fila(c, 'TOTAL');
    const eq = tabla(cap, 'casos_equipo', 'cas-eq-tabla');
    const cMv = col(m, 'VALORIZADO'), cMp = (() => { try { return col(m, '% VALOR'); } catch (e) { return -1; } })();
    const marcas = cuerpo(m).map(r => ({ nom: r[0], n: num(r[1]), val: num(r[cMv]), p: cMp >= 0 ? num(r[cMp]) : null }));
    const flujo = texto(cap, 'casos_flujo', 'cas-flujo');
    return { n_eq: num(tm[1]), n_marcas: parseInt((tm[0].match(/(\d+)/) || [])[1], 10), val: num(tm[cMv]),
      marcas: marcas.sort((a, b) => b.val - a.val),
      equipos: cuerpo(eq).map(r => ({ nom: (r[0] || '').replace(/^[▶▸►]\s*/, '') + ' ' + r[1], n: num(r[2]) })),
      clientes: clis.filter(r => r !== sin).map(r => ({ nom: r[0], n: num(r[1]), val: num(r[3]), fac: num(r[4]) })),
      n_cli: tc ? parseInt((String(tc[0]).match(/(\d+)/) || [])[1], 10) : null,
      sin_eq: sin ? num(sin[1]) : 0, sin_val: sin ? num(sin[3]) : 0,
      fact: tc ? num(tc[4]) : null, contrato: tc ? num(tc[6]) : null, etapas: etapasFlujo(flujo), _raw: { tm: tm, tc: tc } };
  }
  function etapasFlujo(txt) {
    const nombres = ['En Diagnóstico', 'Espera de Diagnóstico', 'Espera OC', 'Espera Repuestos', 'En Reparación', 'Otros'];
    return txt.split('N° Equipos').slice(1, nombres.length + 1).map((p, i) => {
      const n = p.match(/(\d+)/), v = p.match(/Valorizado total\s*\|?\s*(MM\$[\d.,]+)/);
      return { nom: nombres[i], n: n ? +n[1] : 0, val: v ? num(v[1]) : 0 };
    });
  }

  function hComposicion(cap) {
    const t = tabla(cap, 'fac_tipo_cli', 'pf-comp-tabla');
    const cF = col(t, 'FACT. 2026'), cP = col(t, '% FACT.'), c25 = col(t, 'FACT. 2025');
    const g = (pref, k) => { const r = fila(t, pref); if (!r) throw new Error('falta la fila «' + pref + '»'); return num(r[k]); };
    const tt = necesito(fila(t, 'TOTAL', true), 'TOTAL');
    return { tot: num(tt[cF]), tc: g('Total Contratos', cF), tc_p: g('Total Contratos', cP), tm: g('Total Mantenciones', cF), tm_p: g('Total Mantenciones', cP),
      cc: g('Con Contrato', cF), cc_p: g('Con Contrato', cP), sc: g('Sin Contrato', cF), sc_p: g('Sin Contrato', cP),
      ca: g('Contratos Activos', cF), spot_c: g('Facturación Spot Clientes con', cF), spot_s: g('Facturación Spot Clientes sin', cF),
      cv: g('Contratos Vencidos', cF), nue: g('Nuevos', cF), nue_p: g('Nuevos', cP), perd_n: g('Perdidos', 1), perd_25: g('Perdidos', c25) };
  }

  function hLineas(cap) {
    const leer = clave => {
      const t = tabla(cap, clave, 'pf-lin-res');
      if (!t.length) return null;
      const h = t[0];
      const out = {};
      t.slice(1).forEach(r => {
        const o = {};
        h.forEach((nom, j) => { o[normCol(nom)] = j === 0 ? r[j] : num(r[j]); });
        out[norm(r[0])] = o;
      });
      return out;
    };
    return { fac: leer('lin_negocio'), mn: leer('lin_margen_neto') };
  }

  function hVencimientos(cap, A, H) {
    const D = (typeof DATA !== 'undefined' && Array.isArray(DATA)) ? DATA : [];
    const hz = D.filter(x => (x.dias_vence == null ? 9999 : x.dias_vence) <= 90);
    const venc = hz.filter(x => x.dias_vence < 0);
    const mesFin = x => { const m = String(x.fin_fmt || '').match(/^(\d\d)\/(\d\d)\/(\d{4})$/); return m ? { m: +m[2] - 1, y: +m[3] } : null; };
    const esteMes = hz.filter(x => { const f = mesFin(x); return x.dias_vence >= 0 && f && f.m === H.mes && f.y === H.anio; });
    const com = hz.filter(x => x.tipo !== 'Garantia'), gar = hz.filter(x => x.tipo === 'Garantia');
    const s = L => L.reduce((a, x) => a + (x.val || 0), 0) / 1e6;
    return { n: hz.length, n_cli: new Set(hz.map(x => x.cliente)).size, monto: s(hz), n_venc: venc.length, m_venc: s(venc),
      mes: cap1(MESES[H.mes]), n_mes: esteMes.length, m_mes: s(esteMes), n_com: com.length, m_com: s(com), n_gar: gar.length, m_gar: s(gar) };
  }

  function hBI(cap) {
    const k = texto(cap, 'bi_kpi', 'pb-kpi');
    const parte = k.split('\n').map(x => x.trim()).filter(Boolean);
    const tras = (lbl, i) => {
      const j = parte.findIndex(x => x.toLowerCase().indexOf(lbl.toLowerCase()) === 0);
      if (j < 0) throw new Error('falta «' + lbl + '» en los indicadores');
      return parte[j + (i || 1)];
    };
    const h = tabla(cap, 'bi_heat_linea', 'pb-heat');
    const anios = h[0].slice(1, -1);
    const celda = c => { const m = String(c || '').match(/([\d.]+)\s*\(MM\$([\d.,]+)\)/); return m ? [num(m[1]), num(m[2])] : [0, 0]; };
    const tr = necesito(fila(h, 'TOTAL'), 'TOTAL del mapa');
    const tot = {}; anios.forEach((a, i) => { tot[a] = celda(tr[i + 1]); });
    const lin = {}; h.slice(1).forEach(r => { if (r && r[0] !== 'TOTAL') lin[norm(r[0])] = celda(r[r.length - 1]); });
    const fut = anios.filter(a => /^\d{4}$/.test(a));
    const sum2 = L => [L.reduce((s, a) => s + tot[a][0], 0), L.reduce((s, a) => s + tot[a][1], 0)];
    const rango = (a0, a1) => fut.filter(a => +a >= a0 && +a <= a1);
    return { eq: num(tras('Equipos en la BI')), cli: num(String(tras('Equipos en la BI', 2)).replace(/\D/g, '')), val: num(tras('Valorización')),
      eq_val: num(String(tras('Valorización', 2)).split(' ')[0]), cumplida: num(tras('Vida útil cumplida')), renovar: num(tras('Valor a renovar')),
      a0: fut[0], a1: fut[fut.length - 1], fut: sum2(fut), primero: tot[fut[0]], r3: sum2(rango(+fut[1], +fut[3])), r3_a0: fut[1], r3_a1: fut[3],
      lin: lin };
  }

  function hHallazgos(cap) {
    const t = texto(cap, 'visitas_hallazgos', 'vh-box');
    const bloque = (tit) => {
      const i = t.toUpperCase().indexOf(tit);
      if (i < 0) throw new Error('falta «' + tit + '»');
      const resto = t.slice(i + tit.length);
      const fin = resto.search(/OPORTUNIDADES COMERCIALES|CLIENTES QUE REQUIEREN ATENCI|PRESENCIA DE COMPETENCIA/i);
      return fin > 0 ? resto.slice(0, fin) : resto;
    };
    const parse = b => {
      const n = (b.match(/(\d[\d.]*)\s*\n?\s*clientes/i) || [])[1];
      const vis = (b.match(/(\d[\d.]*)\s*visitas/i) || [])[1];
      const men = (b.match(/Más mencionados:[ \t]*([^\n]*)/i) || [])[1] || '';
      const top = men.split('·').map(x => x.trim()).filter(Boolean).map(x => {
        const m = x.match(/^(.*?)\s*\((\d+)\)\s*$/);
        return m ? { nom: m[1].trim(), n: +m[2] } : { nom: x.replace(/\s+/g, ' ').trim(), n: null };
      });
      return { n: num(n), vis: num(vis), top: top, txt: b };
    };
    const op = parse(bloque('OPORTUNIDADES COMERCIALES')), at = parse(bloque('CLIENTES QUE REQUIEREN ATENCI')), co = parse(bloque('PRESENCIA DE COMPETENCIA'));
    at.reclamo = num((at.txt.match(/(\d+)\s*con reclamo/i) || [])[1]);
    at.falla = num((at.txt.match(/(\d+)\s*con equipos (?:con|en) falla/i) || [])[1]);
    return { op: op, at: at, co: co };
  }

  function hPpto27(cap) {
    const top = texto(cap, 'p27_top', 'p27-card-top'), prog = texto(cap, 'p27_prog', 'p27-card-prog');
    const tt = tabla(cap, 'p27_top', 'p27-card-top'), tp = tabla(cap, 'p27_prog', 'p27-card-prog');
    // Indicadores de arriba: «PPTO 2027 · % FACTURACIÓN CONTRATOS / 58,1% / MM$1.887,8 …»
    const L = top.split('\n').map(x => x.trim()).filter(Boolean);
    const kpi = lbl => {
      const j = L.findIndex(x => normCol(x) === normCol(lbl));
      if (j < 0) throw new Error('falta el indicador «' + lbl + '»');
      return { p: num(L[j + 1]), mm: num((L[j + 2].match(/MM\$\s?-?[\d.,]+/) || [''])[0]) };
    };
    const cT = { tot: col(tt, 'Total'), p: col(tt, '% total'), acum: col(tt, '% acum.') };
    const clientes = tt.filter(r => /^\d+$/.test(r[0])).map(r => ({ nom: r[1].replace(/^[▶▸►]\s*/, ''), tot: num(r[cT.tot]), p: num(r[cT.p]), acum: num(r[cT.acum]) }));
    const c = { n: col(tp, 'CONTRATOS'), monto: col(tp, 'MONTO TOTAL'), p: col(tp, '% PPTO'), prom: col(tp, 'PROM. X CONTRATO'),
      mg: col(tp, '% MARGEN'), mgt: col(tp, 'MARGEN TOTAL') };
    const prg = pref => {
      const r = necesito(fila(tp, pref), 'fila ' + pref);
      return { n: num(r[c.n]), monto: num(r[c.monto]), p: num(r[c.p]), prom: num(r[c.prom]), mg: num(r[c.mg]), mgt: num(r[c.mgt]) };
    };
    const sinTipo = prog.match(/(\d+)\s+filas\s+\(MM\$([\d.,]+)\)\s+no tienen tipo/i);
    return { ctr: kpi('PPTO 2027 · % FACTURACIÓN CONTRATOS'), otr: kpi('PPTO 2027 · % FACTURACIÓN OTROS'),
      real: kpi('REAL 2026 · % FACTURACIÓN CONTRATOS'), clientes: clientes,
      basic: prg('BASIC CARE'), adv: prg('ADVANCED CARE'), prof: prg('PROFESIONAL CARE'), tot: prg('Total contratos'), sin: prg('Sin contrato'),
      sin_tipo: sinTipo ? { n: +sinTipo[1], mm: num(sinTipo[2]) } : null };
  }

  // ════════════════════════════════════════════════════════════════
  // REGLAS POR SLIDE
  // ════════════════════════════════════════════════════════════════
  const MMR = '-?MM\\$\\s?-?[\\d.]+(?:[,.]\\d+)?', PCT = '[+-]?[\\d.]+(?:,\\d+)?\\s?%', NUM = '[\\d.]+(?:,\\d+)?', NOM = '[^():;]+?';
  const R = (re, g, extra) => Object.assign({
    re: new RegExp(re.replace(/MMR/g, MMR).replace(/PCT/g, PCT).replace(/NUM/g, NUM).replace(/NOM/g, NOM).replace(/\\w/g, '\\p{L}'), 'su'), g: g || {} }, extra || {});
  const w = (c, si, no) => c ? si : no;
  const sel = (H, k) => { const v = H[k]; if (!v) throw new Error('sin datos de «' + k + '»' + (H._errores && H._errores[k] ? ': ' + H._errores[k] : '')); return v; };

  const F = {};

  // 1 · Portada: fecha del comité.
  F.portada = { bullets: [
    R('^(?<d>\\d{1,2}) (?<m>[a-záéíóú]+) (?<y>\\d{4})$', {
      d: H => String(+necesito(H.fechaComite, 'fecha del comité').slice(8, 10)),
      m: H => MESES[+H.fechaComite.slice(5, 7) - 1], y: H => H.fechaComite.slice(0, 4) }),
  ], fijos: [/^Comité TECSERVICE$/, /^DOCUMENTO CONFIDENCIAL/, /^Queda prohibido/] };

  // 7 · Facturación de la semana
  const fa = H => sel(H, 'fac');
  F.s_facturacion = {
    titulo: R('^Resultado (?<s>\\d)\\s*°\\s*Semana de (?<mes>\\w+)$', { s: H => String(Math.ceil(H.dia / 7)), mes: H => cap1(MESES[H.mes]) }),
    bullets: [
      R('^• A (?<mes>\\w+) se acumulan (?<a>MMR) de facturación, concentrada principalmente en Servicio Técnico \\((?<b>MMR)\\)', {
        mes: H => MESES[H.mes], a: H => MM(fa(H).tot), b: H => MM(fa(H).st) }),
      R('^• Servicio Técnico acumula (?<a>MMR) de facturación, representando (?<p>PCT) de la facturación acumulada', {
        a: H => MM(fa(H).st), p: H => P(fa(H).st / fa(H).tot * 100) }),
      R('^• La facturación acumulada alcanza (?<a>MMR), un (?<p>PCT) (?<w>por sobre el|por debajo del) mismo per[ií]odo del año anterior, equivalente a (?<d>MMR) (?<w2>adicionales|menos)', {
        a: H => MM(fa(H).tot), p: H => P(Math.abs(fa(H).var_aa_p)), w: H => w(fa(H).var_aa >= 0, 'por sobre el', 'por debajo del'),
        d: H => MM(Math.abs(fa(H).var_aa)), w2: H => w(fa(H).var_aa >= 0, 'adicionales', 'menos') }),
      R('^• Trazabilidad acumula (?<a>MMR) y presenta un avance mensual de (?<p>PCT) (?<w>bajo|sobre) el presupuesto, mientras que Servicio Técnico se encuentra (?<q>PCT) (?<w2>bajo|sobre) presupuesto mensual', {
        a: H => MM(fa(H).tz), p: H => P(Math.abs(fa(H).tz_dppto), Math.abs(Math.abs(fa(H).tz_dppto) - 100) < 0.05 ? 0 : 1),
        w: H => w(fa(H).tz_dppto < 0, 'bajo', 'sobre'), q: H => P(Math.abs(fa(H).st_dppto)), w2: H => w(fa(H).st_dppto < 0, 'bajo', 'sobre') }),
    ] };

  // 8 · Garantías vigentes
  const ga = H => sel(H, 'gar');
  const linGar = (H, n) => { const x = ga(H).L[norm(n)]; if (!x) throw new Error('falta la línea ' + n); return x; };
  F.s_garantias = { bullets: [
    R('^La cartera de garantías vigentes alcanza (?<a>MMR) de ingresos estimados, asociados a (?<n>NUM) contratos, con (?<b>MMR) de costo estimado y (?<c>MMR) aún por consumir', {
      a: H => MM(ga(H).monto), n: H => N(ga(H).n), b: H => MM(ga(H).costo), c: H => MM(ga(H).rem) }),
    R('^El costo estimado representa aproximadamente (?<p>PCT) de los ingresos, dejando un margen estimado cercano al (?<q>PCT)', {
      p: H => P(ga(H).costo / ga(H).monto * 100), q: H => P(100 - +(ga(H).costo / ga(H).monto * 100).toFixed(1)) }),
    R('^La cartera presenta una alta concentración en los contratos de mayor monto: los 10 principales reúnen aproximadamente (?<a>MMR), equivalentes al (?<p>PCT) del monto total', {
      a: H => MM(ga(H).top10), p: H => P(ga(H).top10 / ga(H).monto * 100) }),
    R('^Los contratos presentan distintos niveles de consumo y vigencia, con vencimientos que se extienden hasta (?<y>\\d{4})', {
      y: H => String(ga(H).fin_max) }),
    R('^Esterilización concentra la mayor parte de la cartera, tanto en número de contratos como en monto, mientras que Dental presenta una participación menor', {}, {
      verificar: H => { const L = ga(H).lineas; const e = linGar(H, 'Esterilización'), d = linGar(H, 'Dental');
        return L.every(x => x.n <= e.n && x.suma <= e.suma) && L.every(x => x === d || x.suma >= d.suma); } }),
    R('^La cartera mantiene (?<a>MMR) de costo estimado remanente', { a: H => MM(ga(H).rem) }),
  ] };

  // 9 · Garantías por línea de negocio
  const ordenPor = (H, k, desc) => ga(H).lineas.slice().sort((a, b) => desc ? b[k] - a[k] : a[k] - b[k]);
  F.s_garantias_lin = { bullets: [
    R('^• Esterilización concentra la mayor parte de la cartera, con (?<n>NUM) contratos por (?<a>MMR), equivalentes al (?<p>PCT) del monto total, y (?<r>MMR) de costo remanente', {
      n: H => N(linGar(H, 'Esterilización').n), a: H => MM(linGar(H, 'Esterilización').suma), p: H => P(linGar(H, 'Esterilización').suma / ga(H).T.suma * 100),
      r: H => MM(linGar(H, 'Esterilización').rem) }, { verificar: H => ordenPor(H, 'suma', true)[0].nom.indexOf('Esteril') === 0 }),
    R('^• Endoscopía cuenta con (?<n>NUM) contratos por (?<a>MMR), representando el (?<p>PCT) de la cartera, con (?<r>MMR) de costo remanente', {
      n: H => N(linGar(H, 'Endoscopía').n), a: H => MM(linGar(H, 'Endoscopía').suma), p: H => P(linGar(H, 'Endoscopía').suma / ga(H).T.suma * 100),
      r: H => MM(linGar(H, 'Endoscopía').rem) }),
    R('^• Dental presenta (?<n>NUM) contratos por (?<a>MMR), equivalentes al (?<p>PCT) del monto total, con (?<r>MMR) de costo remanente', {
      n: H => N(linGar(H, 'Dental').n), a: H => MM(linGar(H, 'Dental').suma), p: H => P(linGar(H, 'Dental').suma / ga(H).T.suma * 100),
      r: H => MM(linGar(H, 'Dental').rem) }),
    R('^• La cartera total alcanza (?<n>NUM) contratos por (?<a>MMR), con un costo estimado de (?<b>MMR) y (?<c>MMR) aún por consumir', {
      n: H => N(ga(H).T.n), a: H => MM(ga(H).T.suma), b: H => MM(ga(H).T.costo), c: H => MM(ga(H).T.rem) }),
    R('^• El porcentaje de consumo alcanza (?<p>PCT) a nivel general, siendo (?<l1>\\w+) la línea con mayor avance \\((?<p1>PCT)\\), seguida de (?<l2>\\w+) \\((?<p2>PCT)\\) y (?<l3>\\w+) \\((?<p3>PCT)\\)', {
      p: H => P(ga(H).T.cons),
      l1: H => ordenPor(H, 'cons', true)[0].nom, p1: H => P(ordenPor(H, 'cons', true)[0].cons),
      l2: H => ordenPor(H, 'cons', true)[1].nom, p2: H => P(ordenPor(H, 'cons', true)[1].cons),
      l3: H => ordenPor(H, 'cons', true)[2].nom, p3: H => P(ordenPor(H, 'cons', true)[2].cons) }),
    R('^• Los contratos presentan un promedio de (?<d>NUM) días restantes, destacando (?<l1>\\w+) con (?<d1>NUM) días, (?<l2>\\w+) con (?<d2>NUM) días y (?<l3>\\w+) con (?<d3>NUM) días', {
      d: H => N(ga(H).T.dias),
      l1: H => ordenPor(H, 'dias', true)[0].nom, d1: H => N(ordenPor(H, 'dias', true)[0].dias),
      l2: H => ordenPor(H, 'dias', true)[1].nom, d2: H => N(ordenPor(H, 'dias', true)[1].dias),
      l3: H => ordenPor(H, 'dias', true)[2].nom, d3: H => N(ordenPor(H, 'dias', true)[2].dias) }),
  ] };

  // 10 · Brechas de facturación (tres cajas)
  const b = H => sel(H, 'br'), s = H => sel(H, 'stk');
  const it = (L, i, que) => { if (!L[i]) throw new Error('el ranking ' + que + ' tiene menos de ' + (i + 1) + ' ítems'); return L[i]; };
  F.s_brechas = { bullets: [
    R('^En total (?<a>MMR) por facturar', { a: H => MM(b(H).op_total) }),
    R('^Se concentra fuerte: dos clientes explican el (?<p>PCT)', { p: H => P(b(H).op_top.reduce((x, c) => x + c.p, 0), 0) }),
    R('^(?<nom>NOM): (?<a>MMR) \\((?<p>PCT)\\)$', {
      nom: (H, i) => nombre(it(b(H).op_top, i, 'de oportunidades').nom, H), a: (H, i) => MM(it(b(H).op_top, i).mm), p: (H, i) => P(it(b(H).op_top, i).p) }, { lista: 'op' }),
    R('^De (?<n>NUM) clientes, se esperaba una facturación de (?<a>MMR), sin embargo, a la fecha se ha facturado solo (?<b>MMR) \\(brecha (?<c>MMR)\\)', {
      n: H => N(b(H).ct_n), a: H => MM(b(H).ct_esp), b: H => MM(b(H).ct_real), c: H => MM(b(H).ct_gap) }),
    R('^(?<nom>NOM) \\((?<a>MMR) vs\\. (?<b>MMR) real\\)$', {
      nom: (H, i) => nombre(it(b(H).ct_top, i, 'bajo contrato').nom, H), a: (H, i) => MM(it(b(H).ct_top, i).esp), b: (H, i) => MM(it(b(H).ct_top, i).real) }, { lista: 'ct' }),
    R('^Hay un total de (?<a>MMR) de repuestos que no tienen stock\\. Son (?<n>NUM) SKU distintos \\((?<m>NUM) pares cliente-SKU\\) en (?<c>NUM) clientes', {
      a: H => MM(s(H).total), n: H => N(s(H).n_sku), m: H => N(s(H).n_pares), c: H => N(s(H).n_cli) }),
    R('^(?<nom>NOM): (?<p>PCT)(?: de la brecha)? \\((?<n>NUM) SKU\\)\\.?$', {
      nom: (H, i) => nombre(it(s(H).top, i, 'sin stock').nom, H), p: (H, i) => P(it(s(H).top, i).p), n: (H, i) => N(it(s(H).top, i).sku) }, { lista: 'stk' }),
    R('^(?<p>PCT) se cubre por stock en bodega', { p: H => P(s(H).cob_stock, 0) }),
    R('^(?<p>PCT) se cubre por back order', { p: H => P(s(H).cob_bo, 0) }),
    R('^Stock \\+ back order = (?<p>PCT)', { p: H => P(Math.round(s(H).cob_stock) + Math.round(s(H).cob_bo), 0) }),
    R('^El restante (?<p>PCT) son (?<a>MMR) en (?<n>NUM) pares cliente-SKU\\. Se explica principalmente porque (?<x>NUM) de los (?<y>NUM) pares \\((?<q>PCT)\\) no figuran en el maestro de inventario', {
      p: H => P(100 - Math.round(s(H).cob_stock) - Math.round(s(H).cob_bo), 0), a: H => MM(s(H).resto), n: H => N(s(H).n_resto),
      x: H => N(s(H).sin_maestro), y: H => N(s(H).n_pares), q: H => P(s(H).sin_maestro / s(H).n_pares * 100, 0) }),
  ], fijos: [/^Principales clientes:?$/, /^Cobertura de estos repuestos/, /^Op\. X facturar$/, /^Facturaciones bajo contrato$/, /^Sin Stock de Repuestos$/] };

  // 11 · Rotación de la brecha sin stock
  // La suma usa las cifras con un decimal, como se leen en la tabla.
  const br_ = H => necesito(s(H).bruto, 'tabla Brecha por cliente');
  const sumBr = (H, n) => br_(H).slice(0, n).reduce((x, c) => x + r1(c.mm), 0);
  F.s_stock = { bullets: [
    R('^El stock pendiente alcanza (?<a>MMR), distribuido en (?<n>NUM) SKU y (?<c>NUM) clientes', {
      a: H => MM(s(H).total), n: H => N(s(H).n_lineas), c: H => N(s(H).n_cli) }),
    R('^El (?<a>PCT) del stock presenta baja rotación, mientras que un (?<b>PCT) corresponde a rotación media, un (?<c>PCT) a alta rotación y un (?<d>PCT) a productos sin rotación', {
      a: H => P(s(H).rot_baja), b: H => P(s(H).rot_media), c: H => P(s(H).rot_alta), d: H => P(s(H).rot_sin) }),
    R('^Los 3 principales clientes concentran (?<a>MMR), equivalentes aproximadamente al (?<p>PCT) del stock pendiente', {
      a: H => MM(sumBr(H, 3)), p: H => P(sumBr(H, 3) / s(H).total * 100, 0) }),
    R('^Solo el (?<p>PCT) del stock presenta rotación media o alta', { p: H => P(s(H).rot_media + s(H).rot_alta) }),
    R('^(?<nom1>NOM) concentra el mayor stock pendiente, con (?<a>MMR), seguido por (?<nom2>NOM) \\((?<b>MMR)\\) y (?<nom3>NOM) \\((?<c>MMR)\\)', {
      nom1: H => nombre(it(br_(H), 0).nom, H), a: H => MM(br_(H)[0].mm), nom2: H => nombre(it(br_(H), 1).nom, H), b: H => MM(br_(H)[1].mm),
      nom3: H => nombre(it(br_(H), 2).nom, H), c: H => MM(br_(H)[2].mm) }),
    R('^Los 10 principales clientes concentran aproximadamente (?<a>MMR), equivalentes al (?<p>PCT) del stock pendiente', {
      a: H => MM(sumBr(H, 10)), p: H => P(sumBr(H, 10) / s(H).total * 100, 0) }),
  ] };

  // 19, 21 y 23 · EERR (el Limpio usa su propio EERR; el Directorio, el suyo)
  function reglasEerr(k, ebe) {
    const e = H => { const x = sel(H, 'eerr')[k]; if (!x) throw new Error('sin EERR ' + k); return x; };
    const t = (H, c) => necesito(e(H)[c], 'fila ' + c + ' del EERR');
    const mg = (H, c, j) => t(H, 'ing')[j] ? t(H, c)[j] / t(H, 'ing')[j] * 100 : 0;
    return {
      titulo: R('^EERR (?:Limpio |Directorio )?TECSERVICE Cierre (?<m>[A-Za-z]+)-(?<y>\\d\\d)$', {
        m: (H, i, viejo) => { const u = e(H).ult_mes || ''; const j = MESES_ABR.findIndex(x => norm(u).indexOf(norm(x)) === 0);
          if (j < 0) throw new Error('mes de cierre'); return norm(viejo).indexOf(norm(MESES_ABR[j])) === 0 ? viejo : MESES_ABR[j]; },
        y: H => String(H.anio).slice(2) }),
      bullets: [
        R('^Los ingresos acumulados alcanzan (?<a>MMR), (?<w>superando|bajo) el presupuesto en (?<b>MMR) \\((?<p>PCT)\\)', {
          a: H => MM(t(H, 'ing')[0]), w: H => w(t(H, 'ing')[2] >= 0, 'superando', 'bajo'), b: H => MM(Math.abs(t(H, 'ing')[2])), p: H => P(t(H, 'ing')[3], 1, true) }),
        R('^El EBITDA Directo alcanza (?<a>MMR), con un margen de (?<p>PCT), (?<w>superior|inferior) al (?<q>PCT) presupuestado, reflejando una (?<w2>mayor|menor) rentabilidad', {
          a: H => MM(t(H, 'ebd')[0]), p: H => P(mg(H, 'ebd', 0)), w: H => w(mg(H, 'ebd', 0) >= mg(H, 'ebd', 1), 'superior', 'inferior'),
          q: H => P(mg(H, 'ebd', 1)), w2: H => w(mg(H, 'ebd', 0) >= mg(H, 'ebd', 1), 'mayor', 'menor') }),
        R('^Al incorporar GAV Indirecto, el EBITDA Empresa alcanza (?<a>MMR), (?<b>MMR) (?<w>sobre|bajo) presupuesto \\((?<p>PCT)\\), con un margen de (?<q>PCT), (?<w2>superior|inferior) al (?<r>PCT) presupuestado', {
          a: H => MM(t(H, ebe)[0]), b: H => MM(Math.abs(t(H, ebe)[2])), w: H => w(t(H, ebe)[2] >= 0, 'sobre', 'bajo'), p: H => P(t(H, ebe)[3], 1, true),
          q: H => P(mg(H, ebe, 0)), w2: H => w(mg(H, ebe, 0) >= mg(H, ebe, 1), 'superior', 'inferior'), r: H => P(mg(H, ebe, 1)) }),
        R('^El resultado del ejercicio alcanza (?<a>MMR), versus (?<b>MMR) presupuestados, evidenciando que, (?<w>pese a|junto a) los mayores ingresos y EBITDA, el resultado final se encuentra (?<w2>bajo|sobre) presupuesto', {
          a: H => MM(t(H, 'res')[0]), b: H => MM(t(H, 'res')[1]), w: H => w(t(H, 'res')[2] >= 0, 'junto a', 'pese a'), w2: H => w(t(H, 'res')[2] >= 0, 'sobre', 'bajo') }),
        R('^El principal desafío está en mantener la conversión del EBITDA en resultado final, .*?el resultado no operacional acumula (?<a>MMR)', {
          a: H => MM(t(H, 'nop')[0]) }),
      ],
      fijos: [/^Este estado de resultado es el mismo/, /^Costo de ventas en una sola/, /^Depreciación sin el Arriendo/, /^EBITDAR y arriendo/,
        /^Los dos primeros ajustes/],
      manuales: [/^Costo de ventas neto de garantías/],
    };
  }
  F.s_eerr = reglasEerr('eerr', 'ebe');
  F.s_eerr_limpio = reglasEerr('limpio', 'ebi');
  F.s_eerr_dir = reglasEerr('dir', 'ebe');

  // 26 · Equipos detenidos
  const c = H => sel(H, 'cas');
  const etapaMax = H => c(H).etapas.slice().sort((x, y) => y.n - x.n)[0];
  const ETAPA_FRASE = { 'En Diagnóstico': 'diagnóstico', 'Espera de Diagnóstico': 'espera de diagnóstico', 'Espera OC': 'espera de OC',
    'Espera Repuestos': 'espera de repuestos', 'En Reparación': 'reparación', 'Otros': 'otros estados' };
  // Ranking: por valor descendente; en un empate van primero los que ya
  // estaban escritos en la slide, para no cambiar un nombre por otro con la misma cifra.
  const rk = (H, L, k) => {
    const prev = H._previos || [];
    const pos = x => { const j = prev.findIndex(p => mismoCliente(x.nom, p) > 0 || norm(p) === norm(x.nom)); return j < 0 ? 1e9 : j; };
    return L.slice().sort((a, b) => b[k] - a[k] || pos(a) - pos(b));
  };
  F.s_casos = { bullets: [
    R('^En total hay (?<n>NUM) equipos detenidos, correspondientes a (?<c>NUM) clientes y (?<m>NUM) marcas, con una valorización total de (?<a>MMR)', {
      n: H => N(c(H).n_eq), c: H => N(necesito(c(H).n_cli, 'n° de clientes')), m: H => N(c(H).n_marcas), a: H => MM(c(H).val) }),
    R('^El (?<p>PCT) de los equipos se encuentra en (?<e>[^,]+?), equivalente a (?<n>NUM) equipos y (?<a>MMR), siendo la principal concentración', {
      p: H => P(etapaMax(H).n / c(H).n_eq * 100, 0), e: H => ETAPA_FRASE[etapaMax(H).nom] || etapaMax(H).nom.toLowerCase(),
      n: H => N(etapaMax(H).n), a: H => MM(etapaMax(H).val) }),
    R('^(?<mar>[A-ZÁÉÍÓÚÑ&\\- ]+?) concentra aproximadamente (?<a>MMR) del valor de los equipos detenidos, equivalente a cerca del (?<p>PCT) del total, con (?<n>NUM) equipos', {
      mar: H => c(H).marcas[0].nom, a: H => MM(c(H).marcas[0].val), p: H => P(c(H).marcas[0].val / c(H).val * 100, 0), n: H => N(c(H).marcas[0].n) }),
    R('^(?<nom>[^(]+?) \\((?<n>NUM) equipos\\)$', {
      nom: (H, i) => nombre(it(rk(H, c(H).clientes, 'n'), i, 'de clientes').nom, H), n: (H, i) => N(it(rk(H, c(H).clientes, 'n'), i).n) }, { lista: 'cli' }),
    R('^(?<nom>[^–]+?) – (?<n>NUM) equipos \\((?<p>PCT)\\)$', {
      nom: (H, i) => it(rk(H, c(H).equipos, 'n'), i, 'de equipos').nom, n: (H, i) => N(it(rk(H, c(H).equipos, 'n'), i).n),
      p: (H, i) => P(it(rk(H, c(H).equipos, 'n'), i).n / c(H).n_eq * 100, 0) }, { lista: 'eq' }),
  ], fijos: [/^Los equipos con mayor cantidad de unidades detenidas son:?$/] };

  // 29 · Equipos detenidos por cliente
  const cl = (H, i) => it(rk(H, c(H).clientes, 'n'), i, 'de clientes');
  const valTxt = v => v ? 'con ' + MM(v) : 'sin valorización';
  // Cuando la frase nombra clientes puntuales (sin decir que son los primeros),
  // se mantienen esos clientes y sólo se actualizan sus cifras.
  const porNombre = (L, nom) => {
    let mejor = null, pm = 0;
    L.forEach(x => { const s_ = norm(x.nom) === norm(nom) ? 2 : mismoCliente(x.nom, nom); if (s_ > pm) { pm = s_; mejor = x; } });
    if (!mejor) throw new Error('«' + nom + '» ya no está en la tabla');
    return mejor;
  };
  const cn = (H, ctx, g) => porNombre(c(H).clientes, ctx.grupos[g]);
  F.s_casos_cliente = { bullets: [
    R('^Los (?<n>NUM) equipos detenidos se concentran principalmente en (?<s>NUM) equipos sin cliente asociado, equivalentes al (?<p>PCT) del total', {
      n: H => N(c(H).n_eq), s: H => N(c(H).sin_eq), p: H => P(c(H).sin_eq / c(H).n_eq * 100, 0) }),
    R('^Entre los clientes, (?<nom>NOM) concentra (?<n>NUM) equipos, con (?<a>MMR) valorizados y (?<b>MMR) de ingresos facturados a la fecha', {
      nom: H => nombre(cl(H, 0).nom, H), n: H => N(cl(H, 0).n), a: H => MM(cl(H, 0).val), b: H => MM(cl(H, 0).fac) }),
    R('^(?<nom1>NOM) y (?<nom2>NOM) registran (?<n1>NUM) y (?<n2>NUM) equipos detenidos, respectivamente, con valorizados de (?<a>MMR) y (?<b>MMR)', {
      n1: (H, i, v, x) => N(cn(H, x, 'nom1').n), n2: (H, i, v, x) => N(cn(H, x, 'nom2').n),
      a: (H, i, v, x) => MM(cn(H, x, 'nom1').val), b: (H, i, v, x) => MM(cn(H, x, 'nom2').val) }),
    R('^(?<nom1>NOM) y (?<nom2>NOM) mantienen (?<n1>NUM) y (?<n2>NUM) equipos detenidos, respectivamente, uno (?<v1>sin valorización|con MMR) y otro (?<v2>sin valorización|con MMR)', {
      n1: (H, i, v, x) => N(cn(H, x, 'nom1').n), n2: (H, i, v, x) => N(cn(H, x, 'nom2').n),
      v1: (H, i, v, x) => valTxt(cn(H, x, 'nom1').val), v2: (H, i, v, x) => valTxt(cn(H, x, 'nom2').val) }),
    R('^El total de equipos detenidos alcanza un valorizado de (?<a>MMR), frente a (?<b>MMR) de ingresos facturados a la fecha y un contrato anual esperado de (?<c>MMR).*?La concentración de equipos sin cliente asociado representa (?<d>MMR) valorizados, equivalentes a aproximadamente (?<p>PCT) del valorizado total', {
      a: H => MM(c(H).val), b: H => MM(necesito(c(H).fact, 'facturado')), c: H => MM(necesito(c(H).contrato, 'contrato anual')),
      d: H => MM(c(H).sin_val), p: H => P(c(H).sin_val / c(H).val * 100) }),
  ] };

  // 34 · Composición de la facturación
  const m = H => sel(H, 'cmp');
  F.s_composicion = { bullets: [
    R('^• La facturación acumulada (?<y>\\d{4}) \\(enero–(?<mes>\\w+)\\) alcanza (?<a>MMR), distribuida entre contratos \\((?<b>MMR); (?<p>PCT)\\) y mantenciones correctivas y otras facturaciones \\((?<c>MMR); (?<q>PCT)\\)', {
      y: H => String(H.anio), mes: H => MESES[(window.MES_CORTE || H.mes + 1) - 1], a: H => MM(m(H).tot), b: H => MM(m(H).tc), p: H => P(m(H).tc_p),
      c: H => MM(m(H).tm), q: H => P(m(H).tm_p) }),
    R('^• Los clientes con contrato concentran (?<a>MMR) de facturación, equivalentes al (?<p>PCT) del total, mientras que los clientes sin contrato representan (?<b>MMR) \\((?<q>PCT)\\)', {
      a: H => MM(m(H).cc), p: H => P(m(H).cc_p), b: H => MM(m(H).sc), q: H => P(m(H).sc_p) }),
    R('^• Los contratos activos aportan (?<a>MMR), mientras que la facturación spot de clientes que además mantienen contrato alcanza (?<b>MMR)', {
      a: H => MM(m(H).ca), b: H => MM(m(H).spot_c) }),
    R('^• Los clientes sin contrato generan (?<a>MMR) mediante facturación spot y (?<b>MMR) asociados a contratos vencidos', {
      a: H => MM(m(H).spot_s), b: H => MM(m(H).cv) }),
    R('^• Los clientes nuevos aportan (?<a>MMR) de facturación durante (?<y>\\d{4}), equivalentes al (?<p>PCT) del total acumulado', {
      a: H => MM(m(H).nue), y: H => String(H.anio), p: H => P(m(H).nue_p) }),
    R('^• Se identifican (?<n>NUM) clientes perdidos sin facturación actual, que durante (?<y>\\d{4}) generaron (?<a>MMR)', {
      n: H => N(m(H).perd_n), y: H => String(H.anio - 1), a: H => MM(m(H).perd_25) }),
  ] };

  // 35 · Contratos por línea de negocio
  const LN = (H, vista, fila_, colu) => {
    const L = sel(H, 'lin')[vista];
    if (!L) throw new Error('sin la tabla por línea (' + vista + ')');
    const f = L[norm(fila_)];
    if (!f) throw new Error('falta la fila ' + fila_);
    const k = Object.keys(f).find(x => x === normCol(colu)) || Object.keys(f).find(x => x.indexOf(normCol(colu)) === 0);
    if (!k) throw new Error('falta la columna ' + colu);
    return f[k];
  };
  const lineasMN = H => Object.keys(sel(H, 'lin').mn || {}).filter(k => k !== 'TOTAL' && k !== 'SIN CONTRATO');
  F.s_lineas = { bullets: [
    R('^• La facturación acumulada (?<y>\\d{4}) \\(enero–(?<mes>\\w+)\\) alcanza (?<a>MMR), distribuida en (?<c>NUM) clientes y (?<k>NUM) contratos, con un margen bruto de (?<b>MMR) \\((?<p>PCT)\\)', {
      y: H => String(H.anio), mes: H => MESES[(window.MES_CORTE || H.mes + 1) - 1], a: H => MM(LN(H, 'fac', 'TOTAL', 'REAL FACTURADO')),
      c: H => N(LN(H, 'fac', 'TOTAL', 'CLIENTES')), k: H => N(LN(H, 'fac', 'TOTAL', 'CONTRATOS')), b: H => MM(LN(H, 'fac', 'TOTAL', 'MARGEN BRUTO')),
      p: H => P(LN(H, 'fac', 'TOTAL', '% MARGEN')) }),
    R('^• Esterilización concentra el (?<p>PCT) de la facturación total, alcanzando (?<a>MMR), con (?<k>NUM) contratos y un margen bruto de (?<m>PCT), constituyendo la principal línea de negocio', {
      p: H => P(LN(H, 'fac', 'Esterilización', '% DEL TOTAL')), a: H => MM(LN(H, 'fac', 'Esterilización', 'REAL FACTURADO')),
      k: H => N(LN(H, 'fac', 'Esterilización', 'CONTRATOS')), m: H => P(LN(H, 'fac', 'Esterilización', '% MARGEN')) }),
    R('^• Dental y Endoscopía acumulan (?<a>MMR) y (?<b>MMR) de facturación, respectivamente, con márgenes brutos de (?<p>PCT) y (?<q>PCT)', {
      a: H => MM(LN(H, 'fac', 'Dental', 'REAL FACTURADO')), b: H => MM(LN(H, 'fac', 'Endoscopía', 'REAL FACTURADO')),
      p: H => P(LN(H, 'fac', 'Dental', '% MARGEN')), q: H => P(LN(H, 'fac', 'Endoscopía', '% MARGEN')) }),
    R('^• Los clientes sin contrato generan (?<a>MMR) de facturación, equivalentes al (?<p>PCT) del total, con un margen bruto de (?<m>PCT), (?<w>inferior|superior) al de las líneas con contrato', {
      a: H => MM(LN(H, 'fac', 'Sin contrato', 'REAL FACTURADO')), p: H => P(LN(H, 'fac', 'Sin contrato', '% DEL TOTAL')),
      m: H => P(LN(H, 'fac', 'Sin contrato', '% MARGEN')),
      w: H => w(LN(H, 'fac', 'Sin contrato', '% MARGEN') < Math.min(...['Esterilización', 'Dental', 'Endoscopía'].map(l => LN(H, 'fac', l, '% MARGEN'))), 'inferior', 'superior') }),
    R('^• Desde abril, la facturación alcanza (?<a>MMR), con un margen bruto de (?<p>PCT) y un margen neto de (?<q>PCT), equivalente a (?<b>MMR)', {
      a: H => MM(LN(H, 'mn', 'TOTAL', 'REAL FACTURADO DESDE ABRIL')), p: H => P(LN(H, 'mn', 'TOTAL', '% MARGEN BRUTO')),
      q: H => P(LN(H, 'mn', 'TOTAL', '% MARGEN NETO')), b: H => MM(LN(H, 'mn', 'TOTAL', 'MARGEN NETO')) }),
    R('^• Esterilización concentra el (?<p>PCT) de la facturación desde abril, alcanzando (?<a>MMR), con un margen neto de (?<q>PCT), mientras que (?<l>\\w+) presenta el mayor margen neto \\((?<r>PCT)\\)', {
      p: H => P(LN(H, 'mn', 'Esterilización', '% DEL TOTAL')), a: H => MM(LN(H, 'mn', 'Esterilización', 'REAL FACTURADO DESDE ABRIL')),
      q: H => P(LN(H, 'mn', 'Esterilización', '% MARGEN NETO')),
      l: H => { const k = lineasMN(H).sort((x, y) => LN(H, 'mn', y, '% MARGEN NETO') - LN(H, 'mn', x, '% MARGEN NETO'))[0]; return sel(H, 'lin').mn[k][normCol('LÍNEA DE NEGOCIO')]; },
      r: H => P(Math.max(...lineasMN(H).map(k => LN(H, 'mn', k, '% MARGEN NETO')))) }),
  ] };

  // 36 · Vencimientos a 90 días
  const v = H => sel(H, 'vto');
  F.s_vencimientos = { bullets: [
    R('^(?<n>NUM) contratos se encuentran vencidos o vencen dentro del horizonte de 90 días, asociados a (?<c>NUM) clientes y por un monto total de (?<a>MMR)', {
      n: H => N(v(H).n), c: H => N(v(H).n_cli), a: H => MM(v(H).monto) }),
    R('^(?<n>NUM) contratos ya se encuentran vencidos, por (?<a>MMR), siendo el principal foco de gestión inmediata\\. (?<mes>\\w+) concentra (?<k>NUM) contratos \\((?<b>MMR)\\), mientras que (?<n2>NUM) contratos ya se encuentran vencidos \\((?<a2>MMR)\\)', {
      n: H => N(v(H).n_venc), a: H => MM(v(H).m_venc), mes: H => v(H).mes, k: H => N(v(H).n_mes), b: H => MM(v(H).m_mes),
      n2: H => N(v(H).n_venc), a2: H => MM(v(H).m_venc) }),
    R('^\\s*Los contratos vencidos concentran el mayor monto del período, con (?<a>MMR), equivalente aproximadamente al (?<p>PCT) del total del horizonte', {
      a: H => MM(v(H).m_venc), p: H => P(v(H).m_venc / v(H).monto * 100) }),
    R('^\\s*(?<n>NUM) contratos corresponden a la cartera comercial, por (?<a>MMR), mientras que (?<k>NUM) son de garantía, por (?<b>MMR)', {
      n: H => N(v(H).n_com), a: H => MM(v(H).m_com), k: H => N(v(H).n_gar), b: H => MM(v(H).m_gar) }),
  ] };

  // 43 · Prospectos según renovación de la base instalada
  const bi = H => sel(H, 'bi');
  const biLin = (H, l) => { const x = bi(H).lin[norm(l)]; if (!x) throw new Error('falta la línea ' + l); return x; };
  F.s_bi = { bullets: [
    R('^Actualmente, existen (?<a>NUM) equipos instalados en (?<b>NUM) clientes, con una valorización de (?<c>MMR) para (?<d>NUM) equipos valorizados', {
      a: H => N(bi(H).eq), b: H => N(bi(H).cli), c: H => MM(bi(H).val), d: H => N(bi(H).eq_val) }),
    R('^(?<a>NUM) equipos ya cumplieron su vida útil, representando un valor a renovar de (?<b>MMR)', { a: H => N(bi(H).cumplida), b: H => MM(bi(H).renovar) }),
    R('^Entre (?<y0>\\d{4}) y (?<y1>\\d{4}), se identifican (?<a>NUM) equipos que cumplen su vida útil, con un valor potencial de renovación de (?<b>MMR)', {
      y0: H => bi(H).a0, y1: H => bi(H).a1, a: H => N(bi(H).fut[0]), b: H => MM(bi(H).fut[1]) }),
    R('^(?<y>\\d{4}) concentra (?<a>NUM) equipos, equivalentes a (?<b>MMR) de potencial de renovación', {
      y: H => bi(H).a0, a: H => N(bi(H).primero[0]), b: H => MM(bi(H).primero[1]) }),
    R('^El mayor volumen de renovación se concentra entre (?<y0>\\d{4}) y (?<y1>\\d{4}), con (?<a>NUM) equipos y (?<b>MMR) de valor potencial', {
      y0: H => bi(H).r3_a0, y1: H => bi(H).r3_a1, a: H => N(bi(H).r3[0]), b: H => MM(bi(H).r3[1]) }),
    R('^Dental concentra el mayor número de equipos con vencimiento, con (?<a>NUM) equipos y (?<b>MMR), seguido por Esterilización con (?<c>NUM) equipos y (?<d>MMR)', {
      a: H => N(biLin(H, 'DENTAL')[0]), b: H => MM(biLin(H, 'DENTAL')[1]), c: H => N(biLin(H, 'ESTERILIZACIÓN')[0]), d: H => MM(biLin(H, 'ESTERILIZACIÓN')[1]) }),
    R('^La distribución de vencimientos permite construir un pipeline de renovación de largo plazo, priorizando inicialmente los (?<a>NUM) equipos', {
      a: H => N(bi(H).cumplida) }),
  ] };

  // 68 · Comentarios de las visitas (Principales hallazgos)
  const vh = H => sel(H, 'vh');
  F.s_hallazgos = { bullets: [
    R('^Se identifican oportunidades comerciales en (?<n>NUM) clientes\\..*?con oportunidades comerciales son (?<nom1>NOM) \\((?<n1>NUM)\\), (?<nom2>NOM) \\((?<n2>NUM)\\) y (?<nom3>NOM) \\((?<n3>NUM)\\)', {
      n: H => N(vh(H).op.n), nom1: H => nombre(it(vh(H).op.top, 0).nom, H), n1: H => N(it(vh(H).op.top, 0).n),
      nom2: H => nombre(it(vh(H).op.top, 1).nom, H), n2: H => N(it(vh(H).op.top, 1).n), nom3: H => nombre(it(vh(H).op.top, 2).nom, H), n3: H => N(it(vh(H).op.top, 2).n) }),
    R('^Se identifican (?<n>NUM) clientes que requieren atención, asociados a (?<v>NUM) visitas, de las cuales (?<r>NUM) presentan reclamos y (?<f>NUM) corresponden a equipos con fallas', {
      n: H => N(vh(H).at.n), v: H => N(vh(H).at.vis), r: H => N(vh(H).at.reclamo), f: H => N(vh(H).at.falla) }),
    R('^La presencia de competencia se registra en (?<n>NUM) clientes, destacando (?<nom1>NOM) \\((?<n1>NUM)\\), (?<nom2>NOM) \\((?<n2>NUM)\\) y (?<nom3>[^(]+?)\\.?$', {
      n: H => N(vh(H).co.n), nom1: H => nombre(it(vh(H).co.top, 0).nom, H), n1: H => N(it(vh(H).co.top, 0).n),
      nom2: H => nombre(it(vh(H).co.top, 1).nom, H), n2: H => N(it(vh(H).co.top, 1).n), nom3: H => nombre(it(vh(H).co.top, 2).nom, H) }),
  ], fijos: [/^Las visitas permiten identificar oportunidades/] };

  // 91 y 92 · Presupuesto 2027 (se completan con las tablas de la hoja)
  const p7 = H => sel(H, 'p27');
  F.s_p27_top = { bullets: [
    R('^Los contratos explican el (?<p>PCT) de los ingresos PPTO \\d{4} \\((?<a>MMR)\\); reparaciones y trazabilidad aportan el (?<q>PCT) \\((?<b>MMR)\\)', {
      p: H => P(p7(H).ctr.p), a: H => MM(p7(H).ctr.mm), q: H => P(p7(H).otr.p), b: H => MM(p7(H).otr.mm) }),
    R('^La facturación real \\d{4} a la fecha concentra un (?<p>PCT) en contratos \\((?<a>MMR)\\), frente al (?<q>PCT) del PPTO', {
      p: H => P(p7(H).real.p), a: H => MM(p7(H).real.mm), q: H => P(p7(H).ctr.p) }),
    R('^(?<nom1>NOM) lidera con (?<a>MMR) \\((?<p>PCT)\\), seguido por (?:la )?(?<nom2>NOM) con (?<b>MMR) \\((?<q>PCT)\\)', {
      nom1: H => nombre(it(p7(H).clientes, 0, 'de clientes').nom, H), a: H => MM(p7(H).clientes[0].tot), p: H => P(p7(H).clientes[0].p),
      nom2: H => nombre(it(p7(H).clientes, 1, 'de clientes').nom, H), b: H => MM(p7(H).clientes[1].tot), q: H => P(p7(H).clientes[1].p) }),
    R('^Los 10 mayores clientes suman (?<a>MMR) \\((?<p>PCT) del total\\); el margen total de contratos alcanza (?<b>MMR) \\((?<q>PCT)\\)', {
      a: H => MM(p7(H).clientes.slice(0, 10).reduce((x, y) => x + y.tot, 0)), p: H => P(it(p7(H).clientes, 9, 'de clientes').acum),
      b: H => MM(p7(H).tot.mgt), q: H => P(p7(H).tot.mg) }),
  ] };
  F.s_p27_prog = { bullets: [
    R('^Advanced Care Program concentra (?<n>NUM) de los (?<t>NUM) contratos y (?<a>MMR), equivalentes al (?<p>PCT) del PPTO', {
      n: H => N(p7(H).adv.n), t: H => N(p7(H).tot.n), a: H => MM(p7(H).adv.monto), p: H => P(p7(H).adv.p) }),
    R('^Professional Care Program tiene el mayor margen \\((?<m>PCT)\\) y promedia (?<a>MMR) por contrato, frente a (?<b>MMR) de Advanced', {
      m: H => P(p7(H).prof.mg), a: H => MM(p7(H).prof.prom), b: H => MM(p7(H).adv.prom) },
      { verificar: H => p7(H).prof.mg >= p7(H).adv.mg && p7(H).prof.mg >= p7(H).basic.mg }),
    R('^Basic Care Program representa el (?<p>PCT) del PPTO \\d{4} \\((?<a>MMR)\\), con (?<n>NUM) contratos y un margen de (?<m>PCT)', {
      p: H => P(p7(H).basic.p), a: H => MM(p7(H).basic.monto), n: H => N(p7(H).basic.n), m: H => P(p7(H).basic.mg) }),
    R('^Los contratos suman (?<a>MMR) \\((?<p>PCT)\\) con un margen de (?<b>MMR) \\((?<q>PCT)\\); reparaciones y trazabilidad suman (?<c>MMR) \\((?<r>PCT)\\)', {
      a: H => MM(p7(H).tot.monto), p: H => P(p7(H).tot.p), b: H => MM(p7(H).tot.mgt), q: H => P(p7(H).tot.mg),
      c: H => MM(p7(H).sin.monto), r: H => P(p7(H).sin.p) }),
    R('^(?<n>NUM) contratos \\((?<a>MMR)\\) sin tipo de contrato informado quedaron asignados a Advanced', {
      n: H => N(necesito(p7(H).sin_tipo, 'contratos sin tipo').n), a: H => MM(p7(H).sin_tipo.mm) }),
  ] };

  window.PPT_REGLAS = F;
  window.PPT_FMT = { MM: MM, P: P, N: N, num: num, nombre: nombre, bonito: bonito, mismoCliente: mismoCliente, norm: norm };
})();
