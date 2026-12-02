// ═══════════════════════════════════════════════════════════════
// hoja_nuevos.js — Nuevos Clientes
// Depende de: APP_DATA.nuevos_cli (extractor.py · build_nuevos_cli), utils.js
//
// Regla única del panel (02-12-2026): nuevo del año X = facturó en X y no
// facturó nada en X−1 (nuevos 2025: facturan 2025 y no 2024; nuevos 2026:
// facturan 2026 y no 2025). Base de servicio de la BBDD, la misma de
// «Ingresos Totales». Si el cliente tuvo contrato vigente en X se cuenta con
// los contratos y va en la tabla de abajo, no en la de nuevos.
// ═══════════════════════════════════════════════════════════════

let ncAnio = null, ncTip = 'todos', ncSF = 'fact', ncSA = false, ncSrch = '';

const _ncMes = m => m ? MESES_FULL[m - 1] : '—';

function _ncDatos() {
  const N = (window.APP_DATA || {}).nuevos_cli || { anios: [], por_anio: {} };
  if (ncAnio === null) ncAnio = N.anios.length ? N.anios[N.anios.length - 1] : ANO_ACTUAL;
  return { N: N, P: N.por_anio[String(ncAnio)] || { clientes: [], con_contrato: [], total_anio: 0 } };
}

// Clientes nuevos del año en curso (sin contrato): los usan Resumen, PDF y
// Panel Facturación para que todos cuenten lo mismo.
window.nuevosClientesAnio = function (anio) {
  const N = (window.APP_DATA || {}).nuevos_cli || { anios: [], por_anio: {} };
  const a = anio || N.anios[N.anios.length - 1];
  return (N.por_anio[String(a)] || {}).clientes || [];
};

function _ncOk(d) {
  const tOk = ncTip === 'todos' || d.tipo_cli === ncTip;
  const sOk = !ncSrch || d.cliente.toLowerCase().includes(ncSrch) || (d.nombre_bbdd || '').toLowerCase().includes(ncSrch);
  return tOk && sOk;
}

function ncFilter() {
  const { P } = _ncDatos();
  return P.clientes.filter(_ncOk).sort((a, b) => {
    let va = a[ncSF], vb = b[ncSF];
    if (typeof va === 'string') { va = va.toLowerCase(); vb = (vb || '').toLowerCase(); }
    if (va == null) va = -1; if (vb == null) vb = -1;
    return ncSA ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
  });
}

function renderNC() {
  const { N, P } = _ncDatos();
  const enCurso = ncAnio === N.anios[N.anios.length - 1];
  const per = enCurso ? 'Ene–' + (MES_CORTE_NOMBRE || '').slice(0, 3) + ' ' + ncAnio : String(ncAnio);
  document.querySelectorAll('#nc-anio .btn').forEach(b => b.classList.toggle('on', +b.dataset.a === ncAnio));

  const d = ncFilter();
  const tot = d.reduce((s, c) => s + c.fact, 0);
  const ctr = P.con_contrato.filter(_ncOk);
  document.getElementById('nc-k1').textContent = d.length;
  document.getElementById('nc-k2').textContent = mm(tot);
  document.getElementById('nc-k2-l').textContent = 'Facturación ' + per;
  document.getElementById('nc-k3').textContent = pctOf(tot, P.total_anio);
  document.getElementById('nc-k4').textContent = d.length ? mm(tot / d.length) : '—';
  document.getElementById('nc-k5').textContent = ctr.length;
  document.getElementById('nc-tag').textContent =
    'Nuevos ' + ncAnio + ': facturaron en ' + ncAnio + ' y no en ' + (ncAnio - 1) + ' · ' + d.length + ' clientes';
  document.getElementById('nc-th-fact').textContent = 'Facturación ' + per + ' ↕';
  document.getElementById('nc-th-ant2').textContent = 'Facturó en ' + (ncAnio - 2) + ' ↕';
  document.getElementById('nc-ctr-th-fact').textContent = 'Facturación ' + per;

  document.getElementById('tb-ncli').innerHTML = d.length ? d.map((r, i) => `<tr>
    <td class="num" style="color:var(--mut)">${i + 1}</td>
    <td style="font-size:.67rem" title="${r.nombre_bbdd || r.cliente}">${shortN(r.cliente)}</td>
    <td style="font-size:.62rem;color:var(--mut)">${r.tipo_cli || '—'}</td>
    <td style="font-size:.67rem">${_ncMes(r.primer_mes)}</td>
    <td class="num">${r.meses}</td>
    <td class="num" style="color:var(--az2);font-weight:700">${mm(r.fact)}</td>
    <td class="num" style="color:var(--mut)">${pctOf(r.fact, tot)}</td>
    <td class="num" style="color:var(--mut)" title="${r.fact_ant2 > 0 ? 'Vuelve: facturó en ' + (ncAnio - 2) + ', no en ' + (ncAnio - 1) : ''}">${r.fact_ant2 > 0 ? 'Sí · ' + mm(r.fact_ant2) : 'No'}</td>
  </tr>`).join('') : `<tr><td colspan="8" style="text-align:center;padding:2rem;color:var(--mut);font-size:.75rem">Sin clientes nuevos para este filtro</td></tr>`;
  const vuelven = d.filter(r => r.fact_ant2 > 0).length;
  document.getElementById('tfoot-ncli').innerHTML =
    `<td class="flab" colspan="8" style="background:var(--az3);color:rgba(255,255,255,.85);padding:.5rem .7rem;font-size:.64rem">` +
    `${d.length} clientes nuevos · ${mm(tot)} · ${pctOf(tot, P.total_anio)} de la facturación ${per} (${mm(P.total_anio)})` +
    (vuelven ? ` · ${vuelven} vuelven tras un año sin facturar` : '') + `</td>`;
  document.getElementById('nc-nota').innerHTML =
    '<strong>Regla:</strong> un cliente es nuevo en ' + ncAnio + ' si facturó en ' + ncAnio + ' y no facturó nada en ' + (ncAnio - 1) +
    '. Se usa la facturación de servicio de la BBDD (Servicio Técnico, REAS y Trazabilidad; la misma base de «Ingresos Totales»)' +
    (enCurso ? ', hasta ' + MES_CORTE_NOMBRE : '') + '. Si en ' + ncAnio + ' tuvo un contrato vigente, se cuenta con los contratos (tabla de abajo). ' +
    'El mismo cliente con distinta razón social entre años se reconoce como uno solo; no se cuentan las empresas del grupo.';

  document.getElementById('nc-ctr-tit').textContent = 'Clientes nuevos ' + ncAnio + ' que firmaron contrato · ' + ctr.length;
  document.getElementById('tb-ncli-ctr').innerHTML = ctr.length ? ctr.map(r => `<tr>
    <td style="font-size:.67rem" title="${r.nombre_bbdd || r.cliente}">${shortN(r.cliente)}</td>
    <td style="font-size:.62rem;color:var(--mut)">${r.tipo_cli || '—'}</td>
    <td class="num">${r.contrato.n}</td>
    <td>${tipoBadge(r.contrato.tipo)}</td>
    <td style="font-size:.67rem">${r.contrato.inicio_fmt}</td>
    <td style="font-size:.67rem">${r.contrato.fin_fmt}</td>
    <td class="num" style="color:var(--az2)">${mm(r.fact)}</td>
  </tr>`).join('') : `<tr><td colspan="7" style="text-align:center;padding:1.2rem;color:var(--mut);font-size:.72rem">Ninguno</td></tr>`;
}
function ncSort(f) { ncSA = ncSF === f ? !ncSA : (f === 'cliente' || f === 'tipo_cli' || f === 'primer_mes'); ncSF = f; renderNC(); }

function initNuevos() {
  const { N } = _ncDatos();
  const g = document.getElementById('nc-anio');
  if (g && !g.querySelector('.btn')) {
    N.anios.slice().reverse().forEach(a => {
      const b = document.createElement('button');
      b.className = 'btn'; b.dataset.a = a; b.textContent = a;
      b.addEventListener('click', () => { ncAnio = a; renderNC(); });
      g.appendChild(b);
    });
  }
  document.querySelectorAll('#nc-tip .btn').forEach(b => {
    b.addEventListener('click', () => {
      ncTip = b.dataset.t;
      document.querySelectorAll('#nc-tip .btn').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); renderNC();
    });
  });
  document.getElementById('nc-srch').oninput = e => { ncSrch = e.target.value.toLowerCase(); renderNC(); };
  renderNC();
}
