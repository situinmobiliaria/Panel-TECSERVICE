// ═══════════════════════════════════════════════════════════════
// hoja_biobio.js — Región Bío Bío
// Pedido del 09-12-2026: clientes de la región en 2025 y 2026, evolución de
// la facturación y de los contratos, y seguimiento de las OTs de servicio.
// Depende de: APP_DATA.region_biobio (extractor.py · build_region_biobio),
//             APP_DATA.citas (OTs completadas), safeChart, fmtMM
// ═══════════════════════════════════════════════════════════════
(function () {
  const A = window.APP_DATA || {};
  const R = A.region_biobio || {};
  const C = A.citas || {};

  const MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const C25 = '#B8C1D8', C26 = '#002D73', COM = '#002D73', GAR = '#2BAE66';
  const COL_TIPO = ['#C00000', '#D46000', '#002D73', '#2BAE66', '#8E44AD', '#0A8F84', '#B8C1D8'];

  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const nf = (v, d) => (v || 0).toLocaleString('es-CL', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const mm = v => 'MM$' + nf((v || 0) / 1e6, 1);
  const mmv = v => Math.abs(v || 0) >= 1 ? mm(v) : '<span style="color:var(--mut)">—</span>';
  const pct = (a, b) => b ? ((a / b - 1) * 100) : null;
  const pctS = v => v == null ? '—' : (v > 0 ? '+' : '') + nf(v, 1) + '%';
  const pctC = v => v == null ? 'var(--mut)' : v >= 0 ? 'var(--gn)' : 'var(--rd)';
  const sum = a => (a || []).reduce((s, v) => s + (v || 0), 0);
  const fecha = iso => iso ? iso.slice(8, 10) + '-' + iso.slice(5, 7) + '-' + iso.slice(0, 4) : '';
  const ordISO = o => new Date((o - 719163) * 864e5).toISOString().slice(0, 10);

  const SEP = 'border-right:1px solid var(--brd)';
  const th = (t, al) => '<th style="position:sticky;top:0;z-index:2;background:var(--az1);color:#fff;padding:.38rem .6rem;' +
    'font-size:.56rem;letter-spacing:.04em;text-align:' + (al || 'left') + ';white-space:nowrap;' + SEP + '">' + t + '</th>';
  const td = (v, st) => '<td style="padding:.26rem .6rem;font-size:.62rem;white-space:nowrap;' + SEP + ';' + (st || '') + '">' + v + '</td>';
  const tn = (v, st) => td(v, 'text-align:right;font-variant-numeric:tabular-nums;' + (st || ''));
  const kpi = (lbl, val, sub, col) => '<div class="kpi" style="--kc:' + (col || 'var(--az2)') + '">' +
    '<div class="kpi-lbl">' + lbl + '</div><div class="kpi-val" style="font-size:1.55rem">' + val + '</div>' +
    '<div class="kpi-sub">' + sub + '</div></div>';
  const card = (titulo, id, extra, cuerpo) => '<div class="card" style="margin-bottom:.9rem"><div class="ch">' +
    '<span class="ct">' + titulo + '</span>' + (extra || '') + '</div><div style="padding:.8rem 1rem" id="' + id + '">' +
    (cuerpo || '') + '</div></div>';
  const seg = (grupo, opts, act) => '<div style="display:flex;gap:.25rem;flex-wrap:wrap">' + opts.map(([k, l]) =>
    '<button data-g="' + grupo + '" data-k="' + k + '" style="font-size:.6rem;padding:.2rem .55rem;border-radius:4px;cursor:pointer;' +
    'border:1px solid var(--az1);' + (k === act ? 'background:var(--az1);color:#fff' : 'background:#fff;color:var(--az1)') +
    '">' + l + '</button>').join('') + '</div>';
  const pill = (t, cls) => '<span class="pill ' + cls + '">' + t + '</span>';
  const tabla = (head, body, alto) => '<div style="overflow:auto;max-height:' + (alto || 460) + 'px;border:1px solid var(--brd);border-radius:6px">' +
    '<table style="width:100%;border-collapse:collapse"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  const fila = (i, celdas) => '<tr style="background:' + (i % 2 ? 'var(--bg2)' : '#fff') + '">' + celdas + '</tr>';

  // ── Datos base ───────────────────────────────────────────────
  const anios = R.anios || [], yP = String(anios[0]), yA = String(anios[1]);
  const MC = R.mes_corte || 12;
  const per = 'Ene–' + MES[MC - 1];
  const CLI = (R.clientes || []).map(c => {
    const a = c.m[yP] || [], b = c.m[yA] || [];
    const p25 = sum(a), y25 = sum(a.slice(0, MC)), y26 = sum(b);
    const est = y26 > 0 && p25 <= 0 ? 'nuevo' : y26 > 0 ? 'sigue' : 'sin';
    return { n: c.n, tipo: c.tipo, a, b, p25, y25, y26, est };
  });
  const parcial = (R.fecha_datos || '').slice(0, 7) === yA + '-' + String(MC).padStart(2, '0');
  const diaDatos = parcial ? fecha(R.fecha_datos) : '';

  let _fCli = 'todos', _fCon = 'vig', _fOt = 'todos';
  const _ch = {};
  const graf = (id, cfg) => {
    if (_ch[id]) _ch[id].destroy();
    const cv = document.getElementById(id);
    _ch[id] = cv ? safeChart(cv.getContext('2d'), cfg) : null;
  };
  const optBar = (extra) => Object.assign({
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } },
    scales: { x: { grid: { display: false } }, y: { grid: { color: '#E2E6F0' }, beginAtZero: true } }
  }, extra || {});

  // ══ 1. CLIENTES ═══════════════════════════════════════════════
  function clientes() {
    const n25 = CLI.filter(c => c.p25 > 0).length, n25p = CLI.filter(c => c.y25 > 0).length;
    const n26 = CLI.filter(c => c.y26 > 0).length;
    const nue = CLI.filter(c => c.est === 'nuevo').length, sin = CLI.filter(c => c.est === 'sin' && c.p25 > 0).length;
    const sig = CLI.filter(c => c.est === 'sigue').length;
    document.getElementById('bb-kpi-cli').innerHTML =
      kpi('Clientes ' + yP, nf(n25), 'facturaron en el año completo' + (MC < 12 ? ' · ' + nf(n25p) + ' en ' + per : ''), C25) +
      kpi('Clientes ' + yA, nf(n26), 'facturaron en ' + per + ' ' + yA + ' · ' +
        '<b style="color:' + pctC(pct(n26, n25p)) + '">' + pctS(pct(n26, n25p)) + '</b> vs ' + per + ' ' + yP, C26) +
      kpi('Continúan', nf(sig), 'facturaron en ' + yP + ' y en ' + yA, '#0A8F84') +
      kpi('Nuevos ' + yA, nf(nue), 'facturan en ' + yA + ' y no en ' + yP, 'var(--gn)') +
      kpi('Sin facturación ' + yA, nf(sin), 'facturaron en ' + yP + ' y nada en ' + yA, 'var(--rd)');

    // Clientes que facturan cada mes
    const cnt = (k, m) => CLI.filter(c => (c[k][m] || 0) > 0).length;
    graf('bb-c-cli', { type: 'bar', data: { labels: MES, datasets: [
      { label: yP, data: MES.map((_, m) => cnt('a', m)), backgroundColor: C25, borderWidth: 0 },
      { label: yA, data: MES.map((_, m) => m < MC ? cnt('b', m) : null), backgroundColor: C26, borderWidth: 0 }] },
      options: optBar() });

    const FIL = { todos: () => true, nuevo: c => c.est === 'nuevo', sigue: c => c.est === 'sigue', sin: c => c.est === 'sin' };
    const lista = CLI.filter(FIL[_fCli]).sort((x, y) => (y.y26 - x.y26) || (y.p25 - x.p25));
    const EST = { nuevo: pill('NUEVO', 'pg'), sigue: pill('CONTINÚA', 'pb'), sin: pill('SIN FACT. ' + yA, 'pd') };
    let t25 = 0, tp = 0, t26 = 0;
    const body = lista.map((c, i) => {
      t25 += c.p25; tp += c.y25; t26 += c.y26;
      const v = pct(c.y26, c.y25);
      return fila(i, td('<span style="color:var(--mut);display:inline-block;width:1.4rem">' + (i + 1) + '</span>' + esc(c.n),
          'max-width:360px;overflow:hidden;text-overflow:ellipsis') + td(esc(c.tipo || '—'), 'color:var(--mut)') + td(EST[c.est]) +
        tn(mmv(c.p25), 'color:var(--mut)') + tn(mmv(c.y25)) + tn(mmv(c.y26), 'font-weight:700') +
        tn(c.y25 > 0 ? pctS(v) : '—', 'color:' + pctC(c.y25 > 0 ? v : null)));
    }).join('') + '<tr style="background:var(--az3);color:#fff;font-weight:800">' + td('TOTAL (' + lista.length + ' clientes)') + td('') + td('') +
      tn(mm(t25)) + tn(mm(tp)) + tn(mm(t26)) + tn(pctS(pct(t26, tp))) + '</tr>';
    document.getElementById('bb-t-cli').innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem;gap:.5rem;flex-wrap:wrap">' +
      seg('cli', [['todos', 'Todos (' + CLI.length + ')'], ['sigue', 'Continúan (' + sig + ')'], ['nuevo', 'Nuevos (' + nue + ')'],
        ['sin', 'Sin facturación ' + yA + ' (' + CLI.filter(c => c.est === 'sin').length + ')']], _fCli) + '</div>' +
      tabla(th('CLIENTE') + th('TIPO') + th('ESTADO') + th('AÑO ' + yP, 'right') + th(per.toUpperCase() + ' ' + yP, 'right') +
        th(per.toUpperCase() + ' ' + yA, 'right') + th('VAR.', 'right'), body);
  }

  // ══ 2. FACTURACIÓN ════════════════════════════════════════════
  function facturacion() {
    const m25 = MES.map((_, m) => sum(CLI.map(c => c.a[m]))), m26 = MES.map((_, m) => sum(CLI.map(c => c.b[m])));
    const tP = sum(m25), tPp = sum(m25.slice(0, MC)), tA = sum(m26);
    const v = pct(tA, tPp);
    const top = CLI.slice().sort((x, y) => y.y26 - x.y26).slice(0, 3);
    const conc = tA ? sum(top.map(c => c.y26)) / tA * 100 : 0;
    document.getElementById('bb-kpi-fac').innerHTML =
      kpi('Facturación ' + yP, mm(tP), 'año completo' + (MC < 12 ? ' · ' + mm(tPp) + ' en ' + per : ''), C25) +
      kpi('Facturación ' + per + ' ' + yA, mm(tA), '<b style="color:' + pctC(v) + '">' + pctS(v) + '</b> vs ' + per + ' ' + yP +
        (parcial ? ' · ' + MES[MC - 1] + ' llega al ' + diaDatos : ''), C26) +
      kpi('Promedio mensual ' + yA, mm(tA / MC), 'vs ' + mm(tP / 12) + ' en ' + yP, '#0A8F84') +
      kpi('Concentración ' + yA, nf(conc, 1) + '%', 'de la facturación la hacen los 3 primeros clientes', 'var(--or)');
    let ac25 = 0, ac26 = 0;
    graf('bb-c-fac', { type: 'bar', data: { labels: MES, datasets: [
      { type: 'bar', label: yP, data: m25.map(x => x / 1e6), backgroundColor: C25, borderWidth: 0, yAxisID: 'y' },
      { type: 'bar', label: yA, data: m26.map((x, m) => m < MC ? x / 1e6 : null), backgroundColor: C26, borderWidth: 0, yAxisID: 'y' },
      { type: 'line', label: 'Acumulado ' + yP, data: m25.map(x => (ac25 += x) / 1e6), borderColor: '#8A94B8', borderDash: [4, 3],
        pointRadius: 2, borderWidth: 1.5, yAxisID: 'y2' },
      { type: 'line', label: 'Acumulado ' + yA, data: m26.map((x, m) => m < MC ? (ac26 += x) / 1e6 : null), borderColor: '#F28C28',
        pointRadius: 2, borderWidth: 2, yAxisID: 'y2' }] },
      options: optBar({ plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } },
          tooltip: { callbacks: { label: c => ' ' + c.dataset.label + ': MM$' + nf(c.raw, 1) } } },
        scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: '#E2E6F0' }, title: { display: true, text: 'MM$ del mes', font: { size: 9 } } },
          y2: { position: 'right', beginAtZero: true, grid: { display: false }, title: { display: true, text: 'MM$ acumulado', font: { size: 9 } } } } }) });

    // Tabla mensual
    let a1 = 0, a2 = 0;
    const body = MES.map((l, m) => {
      a1 += m25[m]; if (m < MC) a2 += m26[m];
      const vm = m < MC ? pct(m26[m], m25[m]) : null, va = m < MC ? pct(a2, a1) : null;
      return fila(m, td(l + (parcial && m === MC - 1 ? '*' : '')) + tn(mmv(m25[m]), 'color:var(--mut)') + tn(m < MC ? mmv(m26[m]) : '—', 'font-weight:700') +
        tn(pctS(vm), 'color:' + pctC(vm)) + tn(mm(a1), 'color:var(--mut)') + tn(m < MC ? mm(a2) : '—') + tn(pctS(va), 'color:' + pctC(va)));
    }).join('');
    document.getElementById('bb-t-fac').innerHTML = tabla(th('MES') + th(yP, 'right') + th(yA, 'right') + th('VAR. MES', 'right') +
      th('ACUM. ' + yP, 'right') + th('ACUM. ' + yA, 'right') + th('VAR. ACUM.', 'right'), body, 520) +
      (parcial ? '<p style="font-size:.55rem;color:var(--mut);margin:.4rem 0 0">* ' + MES[MC - 1] + ' ' + yA + ' llega hasta la última factura (' + diaDatos +
        '); se compara contra el mes completo de ' + yP + '.</p>' : '');
  }

  // ══ 3. CONTRATOS ══════════════════════════════════════════════
  function contratos() {
    const K = R.contratos || [], hoy = R.hoy || new Date().toISOString().slice(0, 10);
    const fin25 = yP + '-12-31', ini26 = yA + '-01-01';
    const vig = d => K.filter(k => k.ini <= d && k.fin >= d);
    const v25 = vig(fin25), vH = vig(hoy);
    const val = l => sum(l.map(k => k.val));
    const nuevos = K.filter(k => k.ini >= ini26 && k.ini <= hoy);
    const term = K.filter(k => k.fin >= ini26 && k.fin < hoy);
    const vt = pct(vH.length, v25.length);
    document.getElementById('bb-kpi-con').innerHTML =
      kpi('Vigentes al 31-12-' + yP, nf(v25.length), mm(val(v25)) + ' anual · ' + v25.filter(k => k.tipo === 'COM').length + ' COM · ' +
        v25.filter(k => k.tipo === 'GAR').length + ' GAR', C25) +
      kpi('Vigentes hoy', nf(vH.length), mm(val(vH)) + ' anual · <b style="color:' + pctC(vt) + '">' + pctS(vt) + '</b> en cantidad', C26) +
      kpi('Nuevos ' + yA, nf(nuevos.length), mm(val(nuevos)) + ' anual · ' + nuevos.filter(k => k.tipo === 'COM').length + ' COM · ' +
        nuevos.filter(k => k.tipo === 'GAR').length + ' GAR', 'var(--gn)') +
      kpi('Terminados en ' + yA, nf(term.length), mm(val(term)) + ' anual que venció este año', 'var(--rd)');

    // Vigentes a fin de cada mes, ene del año anterior a hoy
    const lab = [], com = [], gar = [], vv = [];
    for (const y of anios) for (let m = 0; m < 12; m++) {
      const d = new Date(Date.UTC(y, m + 1, 0)).toISOString().slice(0, 10);
      const dd = d > hoy ? hoy : d;
      if (String(y) === yA && m >= MC) break;
      const l = vig(dd);
      lab.push(MES[m] + ' ' + String(y).slice(2));
      com.push(l.filter(k => k.tipo === 'COM').length); gar.push(l.filter(k => k.tipo === 'GAR').length);
      vv.push(val(l) / 1e6);
    }
    graf('bb-c-con', { type: 'bar', data: { labels: lab, datasets: [
      { label: 'Comerciales', data: com, backgroundColor: COM, borderWidth: 0, stack: 's', yAxisID: 'y' },
      { label: 'Garantías', data: gar, backgroundColor: GAR, borderWidth: 0, stack: 's', yAxisID: 'y' },
      { type: 'line', label: 'Valor anual vigente (MM$)', data: vv, borderColor: '#F28C28', pointRadius: 2, borderWidth: 2, yAxisID: 'y2' }] },
      options: optBar({ plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } },
          tooltip: { mode: 'index', callbacks: { label: c => ' ' + c.dataset.label + ': ' + (c.datasetIndex === 2 ? 'MM$' + nf(c.raw, 1) : c.raw) } } },
        scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: { color: '#E2E6F0' },
          title: { display: true, text: 'Contratos vigentes a fin de mes', font: { size: 9 } } },
          y2: { position: 'right', beginAtZero: true, grid: { display: false }, title: { display: true, text: 'MM$ anual', font: { size: 9 } } } } }) });

    const FIL = { vig: vH, nue: nuevos, ter: term, todos: K };
    const est = k => k.ini > hoy ? pill('POR INICIAR', 'py') : k.fin < hoy ? pill('VENCIDO', 'pgr') :
      k.ini >= ini26 ? pill('NUEVO ' + yA, 'pg') : pill('VIGENTE', 'pb');
    const lista = FIL[_fCon].slice().sort((x, y) => (x.fin < y.fin ? -1 : 1));
    const body = lista.map((k, i) => {
      const dias = Math.round((new Date(k.fin) - new Date(hoy)) / 864e5);
      return fila(i, td('#' + esc(k.n), 'color:var(--mut)') + td(esc(k.cli), 'max-width:320px;overflow:hidden;text-overflow:ellipsis') +
        td(k.tipo === 'COM' ? '<span class="tipo-c">COM</span>' : '<span class="tipo-g">GAR</span>') + td(esc(k.linea || '—')) +
        td(esc(k.prog || '—'), 'color:var(--mut);max-width:170px;overflow:hidden;text-overflow:ellipsis') +
        td(fecha(k.ini)) + td(fecha(k.fin)) + tn(dias >= 0 ? nf(dias) : '—', dias >= 0 && dias <= 90 ? 'color:var(--rd);font-weight:700' : '') +
        tn(mmv(k.val), 'font-weight:700') + td(est(k)));
    }).join('') + '<tr style="background:var(--az3);color:#fff;font-weight:800">' + td('') + td('TOTAL (' + lista.length + ')') +
      td('') + td('') + td('') + td('') + td('') + td('') + tn(mm(val(lista))) + td('') + '</tr>';
    document.getElementById('bb-t-con').innerHTML = '<div style="margin-bottom:.5rem">' +
      seg('con', [['vig', 'Vigentes hoy (' + vH.length + ')'], ['nue', 'Nuevos ' + yA + ' (' + nuevos.length + ')'],
        ['ter', 'Terminados en ' + yA + ' (' + term.length + ')'], ['todos', 'Todos ' + yP + '–' + yA + ' (' + K.length + ')']], _fCon) + '</div>' +
      tabla(th('N°') + th('CLIENTE') + th('TIPO') + th('LÍNEA') + th('PROGRAMA') + th('INICIO') + th('TÉRMINO') +
        th('DÍAS', 'right') + th('VALOR ANUAL', 'right') + th('ESTADO'), body);
  }

  // ══ 4. OTs DE SERVICIO ════════════════════════════════════════
  function ots() {
    const set = new Set(R.ot_cli || []);
    const F = (C.filas || []).filter(f => set.has(f[1]));
    const box = document.getElementById('bb-t-ot');
    if (!F.length) { box.innerHTML = '<p style="font-size:.65rem;color:var(--mut)">Sin OTs de clientes de la región.</p>'; return; }
    const tipos = (C.orden_tipo || C.tipos || []).filter(t => F.some(f => C.tipos[f[2]] === t));
    const meses = C.meses || [];
    const mIdx = [...new Set(F.map(f => f[4]))].sort((a, b) => a - b);
    const m0 = mIdx[0], m1 = mIdx[mIdx.length - 1];
    const rango = []; for (let i = m0; i <= m1; i++) rango.push(i);
    const hrs = sum(F.map(f => f[5])) / 60, ncli = new Set(F.map(f => f[1])).size;
    const rep = F.filter(f => f[7]).length;
    const ult = F.reduce((m, f) => Math.max(m, f[8]), 0);
    const hace30 = ult - 30, n30 = F.filter(f => f[8] > hace30).length;
    document.getElementById('bb-kpi-ot').innerHTML =
      kpi('OTs completadas', nf(F.length), meses[m0].lbl + ' a ' + meses[m1].lbl + ' · ' + nf(F.length / rango.length, 1) + ' al mes', C26) +
      kpi('Clientes atendidos', nf(ncli), 'con al menos una OT en el período', '#0A8F84') +
      kpi('Horas en terreno', nf(hrs, 0), nf(hrs / F.length * 60, 0) + ' min promedio por OT', 'var(--or)') +
      kpi('Con repuesto', nf(rep), nf(rep / F.length * 100, 1) + '% de las OTs (tipo de trabajo _CR)', '#8E44AD') +
      kpi('Últimos 30 días', nf(n30), 'OTs hasta el ' + fecha(ordISO(ult)), 'var(--gn)');

    graf('bb-c-ot', { type: 'bar', data: { labels: rango.map(i => meses[i].lbl), datasets: tipos.map((t, j) => ({
      label: t, data: rango.map(i => F.filter(f => f[4] === i && C.tipos[f[2]] === t).length),
      backgroundColor: COL_TIPO[j % COL_TIPO.length], borderWidth: 0, stack: 's' })) },
      options: optBar({ plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } },
        tooltip: { mode: 'index', callbacks: { footer: it => 'Total: ' + it.reduce((s, x) => s + x.raw, 0) } } },
        scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: { color: '#E2E6F0' } } } }) });

    let body, head;
    if (_fOt === 'tec') {
      const g = {};
      F.forEach(f => { const d = g[f[0]] = g[f[0]] || { n: 0, min: 0, cli: new Set(), ult: 0 }; d.n++; d.min += f[5]; d.cli.add(f[1]); d.ult = Math.max(d.ult, f[8]); });
      head = th('TÉCNICO') + th('OTs', 'right') + th('CLIENTES', 'right') + th('HORAS', 'right') + th('MIN. PROM.', 'right') + th('ÚLTIMA OT');
      body = Object.entries(g).sort((a, b) => b[1].n - a[1].n).map(([k, d], i) => fila(i, td(esc(C.tecnicos[k])) + tn(nf(d.n), 'font-weight:700') +
        tn(nf(d.cli.size)) + tn(nf(d.min / 60, 1)) + tn(nf(d.min / d.n, 0)) + td(fecha(ordISO(d.ult))))).join('');
    } else if (_fOt === 'det') {
      head = th('FECHA') + th('N° CITA') + th('CLIENTE') + th('TIPO') + th('EQUIPO') + th('TÉCNICO') + th('MIN.', 'right') + th('REP.');
      body = F.slice().sort((a, b) => b[8] - a[8]).map((f, i) => fila(i, td(fecha(ordISO(f[8]))) + td('SA-' + f[9], 'color:var(--mut)') +
        td(esc(C.clientes[f[1]]), 'max-width:280px;overflow:hidden;text-overflow:ellipsis') + td(esc(C.tipos[f[2]])) + td(esc(C.equipos[f[3]])) +
        td(esc(C.tecnicos[f[0]])) + tn(nf(f[5])) + td(f[7] ? pill('SÍ', 'py') : ''))).join('');
    } else {
      const g = {};
      F.forEach(f => { const d = g[f[1]] = g[f[1]] || { n: 0, min: 0, t: {}, ult: 0 }; d.n++; d.min += f[5]; d.t[f[2]] = (d.t[f[2]] || 0) + 1; d.ult = Math.max(d.ult, f[8]); });
      const tIdx = tipos.map(t => C.tipos.indexOf(t));
      head = th('CLIENTE') + th('OTs', 'right') + tipos.map(t => th(esc(t).toUpperCase(), 'right')).join('') + th('HORAS', 'right') + th('ÚLTIMA OT') + th('DÍAS SIN OT', 'right');
      body = Object.entries(g).sort((a, b) => b[1].n - a[1].n).map(([k, d], i) => {
        const sinOt = ult - d.ult;
        return fila(i, td(esc(C.clientes[k]), 'max-width:300px;overflow:hidden;text-overflow:ellipsis') + tn(nf(d.n), 'font-weight:700') +
          tIdx.map(j => tn(d.t[j] ? nf(d.t[j]) : '<span style="color:var(--mut)">—</span>')).join('') + tn(nf(d.min / 60, 1)) +
          td(fecha(ordISO(d.ult))) + tn(nf(sinOt), sinOt > 60 ? 'color:var(--rd);font-weight:700' : ''));
      }).join('');
    }
    box.innerHTML = '<div style="margin-bottom:.5rem">' + seg('ot', [['todos', 'Por cliente'], ['tec', 'Por técnico'], ['det', 'Detalle de OTs (' + F.length + ')']], _fOt) + '</div>' +
      tabla(head, body) + '<p style="font-size:.55rem;color:var(--mut);margin:.4rem 0 0;line-height:1.5">OTs completadas de la hoja «Citas Servicios ' +
      'Trimestrales» (fecha y duración modificadas, las mismas de «Servicios en Terreno»). La hoja sólo trae citas completadas, así que no hay ' +
      'pendientes ni canceladas. «Días sin OT» se cuenta hasta la última OT registrada (' + fecha(ordISO(ult)) + ').</p>';
  }

  // ── Esqueleto ────────────────────────────────────────────────
  function esqueleto() {
    const g = n => 'display:grid;grid-template-columns:repeat(' + n + ',1fr);gap:.75rem;margin-bottom:.9rem';
    const cv = (id, h) => '<div style="height:' + (h || 260) + 'px"><canvas id="' + id + '"></canvas></div>';
    const sub = t => '<div class="sh" style="margin-top:1.2rem"><h2 style="font-size:.85rem">' + t + '</h2><div class="sh-line"></div></div>';
    return '<div class="sh"><h2>Región Bío Bío</h2><div class="sh-line"></div><span class="sh-tag">' + yP + ' vs ' + yA + ' · datos al ' +
      fecha(R.fecha_datos) + '</span></div>' +
      '<p style="font-size:.62rem;color:var(--mut);margin:-.3rem 0 .9rem;line-height:1.5">Clientes de la Región del Biobío según «BASE MAPA» y ' +
      '«Región Clientes» (Ñuble va aparte). Facturación de servicio con la base de «Ingresos Totales»: Servicio Técnico y Trazabilidad (sin REAS).</p>' +
      sub('Clientes ' + yP + ' vs ' + yA) + '<div id="bb-kpi-cli" style="' + g(5) + '"></div>' +
      card('Clientes que facturan cada mes', 'bb-g-cli', '', cv('bb-c-cli', 230)) +
      card('Clientes de la región', 'bb-t-cli') +
      sub('Evolución de la facturación') + '<div id="bb-kpi-fac" style="' + g(4) + '"></div>' +
      '<div style="display:grid;grid-template-columns:3fr 2fr;gap:.75rem">' + card('Facturación mensual y acumulada (MM$)', 'bb-g-fac', '', cv('bb-c-fac', 380)) +
      card('Mes a mes', 'bb-t-fac') + '</div>' +
      sub('Evolución de los contratos') + '<div id="bb-kpi-con" style="' + g(4) + '"></div>' +
      card('Contratos vigentes a fin de cada mes', 'bb-g-con', '', cv('bb-c-con', 260)) +
      card('Contratos de la región', 'bb-t-con') +
      sub('Seguimiento de OTs de servicio') + '<div id="bb-kpi-ot" style="' + g(5) + '"></div>' +
      card('OTs completadas por mes y tipo de trabajo', 'bb-g-ot', '', cv('bb-c-ot', 260)) +
      card('OTs de la región', 'bb-t-ot');
  }

  function render() {
    [clientes, facturacion, contratos, ots].forEach(f => { try { f(); } catch (e) { console.warn('biobio', f.name, e); } });
  }

  window.initBioBio = function () {
    const w = document.getElementById('view-biobio');
    if (!w) return;
    if (!R.anios) {
      w.innerHTML = '<div class="sh"><h2>Región Bío Bío</h2><div class="sh-line"></div></div>' +
        '<div style="padding:2rem;color:var(--mut);font-size:.7rem">Sin datos de la región.</div>';
      return;
    }
    if (!w.dataset.init) {
      w.dataset.init = '1';
      w.innerHTML = esqueleto();
      w.addEventListener('click', e => {
        const b = e.target.closest('button[data-g]');
        if (!b) return;
        const g = b.dataset.g, k = b.dataset.k;
        if (g === 'cli') { _fCli = k; clientes(); }
        if (g === 'con') { _fCon = k; contratos(); }
        if (g === 'ot') { _fOt = k; ots(); }
      });
      render();
    }
  };

  const orig = window.sv;
  if (typeof orig === 'function') {
    window.sv = function (name, btn) {
      orig(name, btn);
      if (name === 'biobio') setTimeout(window.initBioBio, 80);
    };
  }
})();
