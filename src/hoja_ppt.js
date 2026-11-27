// ═══════════════════════════════════════════════════════════════
// hoja_ppt.js — Botón «Generar PowerPoint»
// Depende de: ppt_config.js (PPT_CONFIG), ppt_reglas.js (PPT_REGLAS,
//   pptHechos), utils.js (hdEntregar, exportarPanel), JSZip (se carga al
//   pulsar el botón desde cdnjs).
//
// Actualiza una COPIA de la presentación del comité con los datos del
// panel, sin reconstruirla:
//   1. Exporta cada tarjeta que va en el deck con su propio botón Exportar,
//      en el estado con que se pega (filtros, despliegues), y se queda con la
//      imagen en vez de descargarla.
//   2. Abre la plantilla (.pptx) y, en cada imagen mapeada, cambia sólo el
//      contenido: misma forma, mismo marco y el mismo recorte que tenía la
//      imagen vieja (encabezado y nota al pie fuera).
//   3. En los bullets cambia sólo las cifras (y las palabras que dependen del
//      signo) dentro de los tramos de texto existentes: la redacción, las
//      viñetas y el formato de cada tramo quedan como estaban.
//   4. Visitas Realizadas y Programadas: una slide por cada parte del
//      exportable, duplicando o eliminando slides de esas secciones.
//   5. Lo que no sale del panel queda como estaba, con un cuadrado rojo
//      encima para revisarlo a mano.
// Nunca toca la plantilla: descarga un archivo nuevo.
// ═══════════════════════════════════════════════════════════════

(function () {
  'use strict';

  const NS = {
    p: 'http://schemas.openxmlformats.org/presentationml/2006/main',
    a: 'http://schemas.openxmlformats.org/drawingml/2006/main',
    r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    rel: 'http://schemas.openxmlformats.org/package/2006/relationships',
    ct: 'http://schemas.openxmlformats.org/package/2006/content-types',
  };
  const RT = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
  const CT_SLIDE = 'application/vnd.openxmlformats-officedocument.presentationml.slide+xml';
  const CT_NOTES = 'application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml';
  const XML_DECL = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n';
  const JSZIP_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
  const EMU_PT = 12700;
  const ROJO = 'FF0000';
  const LADO_MARCA = 320040;            // 0,35" de lado: se ve sin tapar el contenido
  const TOL_ASPECTO = 0.015;            // diferencia de proporción que se absorbe sin achicar

  const espera = ms => new Promise(r => setTimeout(r, ms));
  const cuadro = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // ════════════════════════════════════════════════════════════════
  // 1. CAPTURA DE LOS EXPORTABLES
  // ════════════════════════════════════════════════════════════════

  // Estados de tarjeta que piden algunos exportables (ver PPT_CONFIG.capturas).
  // Cada «antes» guarda lo que había para que el «despues» lo deje igual.
  const _prev = {};
  const ESTADOS = {
    soloComprar() {
      const b = Array.from(document.querySelectorAll('button')).find(x => (x.getAttribute('onclick') || '').indexOf('_brCmpF') >= 0);
      const on = b && /c00000|192,\s*0,\s*0/i.test(b.style.borderColor + b.style.border);
      _prev.cmp = !!on;
      if (!on && window._brCmpF) window._brCmpF();
    },
    todoComprar() { if (!_prev.cmp && window._brCmpF) window._brCmpF(); },
    fill99() { if (window.crFill) window.crFill(99); },
    fill80() { if (window.crFill) window.crFill(80); },
    perdidosAbiertos() {
      // eslint-disable-next-line no-undef
      _prev.pc = typeof _pcAbierta !== 'undefined' ? _pcAbierta : null;
      // eslint-disable-next-line no-undef
      if (typeof _pcAbierta !== 'undefined' && _pcAbierta !== 'perd' && typeof pcToggle === 'function') pcToggle('perd');
    },
    perdidosCerrados() {
      // eslint-disable-next-line no-undef
      if (typeof _pcAbierta !== 'undefined' && _pcAbierta === 'perd' && _prev.pc !== 'perd') pcToggle('perd');
    },
    margenNeto() {
      // eslint-disable-next-line no-undef
      _prev.mg = typeof mgActivo !== 'undefined' ? mgActivo : false;
      // eslint-disable-next-line no-undef
      if (!_prev.mg && typeof pfToggleMargenNeto === 'function') pfToggleMargenNeto();
    },
    margenNetoFuera() {
      // eslint-disable-next-line no-undef
      if (!_prev.mg && typeof mgActivo !== 'undefined' && mgActivo) pfToggleMargenNeto();
    },
    // Comparativo PPTO 2027: las tres parejas de columnas, como en el deck.
    compTodos() {
      _prev.comp = [];
      ['rp', 'p27r', 'p27p'].forEach(k => {
        const b = Array.from(document.querySelectorAll('button')).find(x => (x.getAttribute('onclick') || '').indexOf("p27CompPar('" + k + "')") >= 0);
        if (b && b.getAttribute('aria-pressed') !== 'true' && window.p27CompPar) { window.p27CompPar(k); _prev.comp.push(k); }
      });
    },
    compComoEstaba() { (_prev.comp || []).forEach(k => window.p27CompPar && window.p27CompPar(k)); _prev.comp = []; },
    heatLinea() { if (window._pbHeatEje) window._pbHeatEje('linea'); },
    heatRegion() { if (window._pbHeatEje) window._pbHeatEje('region'); },
    curvaValpo() { if (window._biCvReg) window._biCvReg('Valparaíso'); },
    curvaRM() { if (window._biCvReg) window._biCvReg('Metropolitana'); },
    curvaTodas() { if (window._biCvReg) window._biCvReg('todas'); },
  };

  // Exportables que no son un botón.
  const FUNCIONES = {
    exportarMatriz: () => window.exportarPanel({
      ids: ['bi-mx-box', 'bi-mx-leg'], titulo: 'Matriz de Prospección · % vida útil vs potencial ST anual',
      archivo: 'Matriz_prospeccion',
    }),
    visitasRealizadas: () => _visitas('real'),
    visitasProgramadas: () => _visitas('prog'),
  };

  // La semana que va al deck: la de la fecha de corte (realizadas) y la que
  // viene (programadas), con los dos ejecutivos. Es lo que muestra el panel
  // al abrirlo; si el usuario movió la semana, se vuelve a dejar como estaba.
  async function _visitas(tipo) {
    /* global VS, vsBase, vsRender, vsExportar */
    if (typeof vsExportar !== 'function' || typeof VS === 'undefined') throw new Error('El panel no tiene la hoja de visitas semanales');
    const antes = { eje: VS.eje, sem: VS.sem[tipo], vista: VS.vista };
    VS.eje = 'todas'; VS.sem[tipo] = vsBase(tipo); VS.vista = tipo;
    vsRender(); await cuadro();
    try { await vsExportar(tipo); } finally {
      VS.eje = antes.eje; VS.sem[tipo] = antes.sem; VS.vista = antes.vista; vsRender();
    }
  }

  function _vistaDe(btnId) {
    const b = btnId && document.getElementById(btnId);
    const v = b && b.closest('.view');
    return v ? v.id.replace(/^view-/, '') : null;
  }
  async function _irA(vista) {
    if (!vista || typeof window.sv !== 'function' && typeof sv !== 'function') return;
    const el = document.getElementById('view-' + vista);
    if (!el) return;
    if (!el.classList.contains('on')) {
      const nb = Array.from(document.querySelectorAll('.nb')).find(b => (b.getAttribute('onclick') || '').indexOf("'" + vista + "'") >= 0);
      // eslint-disable-next-line no-undef
      (window.sv || sv)(vista, nb || document.createElement('button'));
      await espera(900);
    }
    await cuadro();
  }
  function _vistaActual() {
    const v = document.querySelector('.view.on');
    return v ? v.id.replace(/^view-/, '') : null;
  }

  // Fila donde termina el encabezado «TECSERVICE — …» de un exportable: la
  // línea azul #002D73 de 2,5 px que lo cierra. Se busca en una copia
  // reducida; devuelve px de la imagen original, 0 si no trae encabezado.
  function finEncabezado(fuente, w, h) {
    // 1600 px de ancho bastan para que la línea de 2,5 px no se pierda al reducir.
    const W = Math.min(w, 1600), H = Math.max(1, Math.round(h * W / w));
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(fuente, 0, 0, W, H);
    const lim = Math.min(H, Math.round(W * 0.08));                // el encabezado está arriba
    const px = g.getImageData(0, 0, W, lim).data;
    const azul = y => {
      let n = 0, t = 0;
      for (let x = 0; x < W; x += 3) {
        const i = (y * W + x) * 4; t++;
        if (px[i] < 45 && Math.abs(px[i + 1] - 45) < 40 && Math.abs(px[i + 2] - 115) < 45) n++;
      }
      return n / t > 0.6;
    };
    const maxGrosor = Math.max(2, Math.round(W * 0.006));        // una línea, no la cabecera de una tabla
    for (let y = 0; y < lim; y++) {
      if (!azul(y)) continue;
      let y2 = y;
      while (y2 + 1 < lim && azul(y2 + 1)) y2++;
      if (y2 - y + 1 <= maxGrosor) return Math.round((y2 + 1) * h / H);
      y = y2;
    }
    return 0;
  }

  async function _canvasAPng(canvas) {
    const hdr = finEncabezado(canvas, canvas.width, canvas.height);
    const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
    if (!blob) throw new Error('No se pudo convertir la imagen');
    const out = { blob: blob, w: canvas.width, h: canvas.height, hdr: hdr };
    try { canvas.width = canvas.height = 0; } catch (e) { /* libera memoria */ }
    return out;
  }

  // Texto y celdas de las tablas de un bloque, tal como se ven en pantalla.
  function _leer(ids) {
    const out = {};
    (ids || []).forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      out[id] = {
        texto: el.innerText,
        tablas: Array.from(el.querySelectorAll('table')).map(t => Array.from(t.rows).map(r =>
          Array.from(r.cells).map(c => c.innerText.replace(/\s+/g, ' ').trim()))),
      };
    });
    return out;
  }

  // Exporta cada tarjeta. Devuelve { imagenes: {clave: [png…]}, tablas, errores }.
  async function capturar(claves, avance, soloTablas) {
    const C = window.PPT_CONFIG.capturas;
    const orig = { entregar: window.hdEntregar, alert: window.alert, salida: window.hdSalida, vista: _vistaActual(),
      scroll: window.scrollY };
    const res = { imagenes: {}, tablas: {}, errores: {} };
    let job = null;
    window.hdSalida = 'png';
    window.hdEntregar = async function (canvas) {
      if (!job) return;
      job.n++;
      if (job.todas || job.n === (job.pagina || 1)) job.pngs.push(await _canvasAPng(canvas));
      job.ultima = Date.now();
    };
    window.alert = m => { if (job) job.alerta = String(m); };
    try {
      for (let i = 0; i < claves.length; i++) {
        const k = claves[i], c = C[k];
        if (!c) { res.errores[k] = 'No está en PPT_CONFIG.capturas'; continue; }
        avance && avance('Exportando ' + (i + 1) + ' de ' + claves.length + ': ' + k);
        job = { n: 0, pngs: [], pagina: c.pagina, todas: !!c.todas, alerta: null, ultima: Date.now() };
        let tarjeta = null, ancho0 = null;
        try {
          await _irA(c.vista || _vistaDe(c.btn));
          if (c.antes) { ESTADOS[c.antes](); await espera(500); await cuadro(); }
          if (c.anchoPx && c.tarjeta && (tarjeta = document.getElementById(c.tarjeta))) {
            ancho0 = tarjeta.style.width;
            tarjeta.style.width = c.anchoPx + 'px';
            await cuadro();
            if (window.Chart && Chart.getChart) tarjeta.querySelectorAll('canvas').forEach(cv => { const ch = Chart.getChart(cv); if (ch) ch.resize(); });
            await espera(400);
          }
          if (soloTablas) {
            if (c.leer) res.tablas[k] = _leer(c.leer);
            continue;
          }
          if (c.fn) {
            await FUNCIONES[c.fn]();
          } else {
            const b = document.getElementById(c.btn);
            if (!b) throw new Error('No se encontró el botón ' + c.btn);
            b.click();
            const t0 = Date.now(), quiere = c.pagina || 1;
            // Termina cuando llegó la imagen que se usa, el botón volvió a su
            // estado (los exportables lo dejan en «Generando…» mientras
            // trabajan) y no llegan más páginas.
            for (;;) {
              await espera(250);
              if (job.alerta) break;
              const ocupado = b.disabled || /Generando/.test(b.textContent || '');
              if (job.n >= quiere && !ocupado && Date.now() - job.ultima > 900) break;
              if (Date.now() - t0 > 180000) throw new Error('El exportable no respondió en 3 minutos');
            }
          }
          if (job.alerta) throw new Error(job.alerta);
          if (!job.pngs.length && !c.todas) throw new Error('El exportable no entregó la imagen ' + (c.pagina || 1));
          res.imagenes[k] = job.pngs;
          if (c.leer) res.tablas[k] = _leer(c.leer);
        } catch (e) {
          res.errores[k] = (e && e.message) || String(e);
          console.warn('PPT captura', k, e);
        } finally {
          if (tarjeta) {
            tarjeta.style.width = ancho0 || '';
            await cuadro();
            if (window.Chart && Chart.getChart) tarjeta.querySelectorAll('canvas').forEach(cv => { const ch = Chart.getChart(cv); if (ch) ch.resize(); });
          }
          if (c.despues) { try { ESTADOS[c.despues](); } catch (e) { /* estado de vuelta */ } }
          job = null;
        }
      }
    } finally {
      window.hdEntregar = orig.entregar; window.alert = orig.alert; window.hdSalida = orig.salida;
      if (orig.vista) await _irA(orig.vista);
      window.scrollTo(0, orig.scroll || 0);
    }
    return res;
  }

  // ════════════════════════════════════════════════════════════════
  // 2. PAQUETE PPTX
  // ════════════════════════════════════════════════════════════════

  class Paquete {
    constructor(zip) { this.zip = zip; this.docs = {}; this.sucios = new Set(); this.refs = null; }
    async xml(path) {
      if (this.docs[path]) return this.docs[path];
      const f = this.zip.file(path);
      if (!f) return null;
      const d = new DOMParser().parseFromString(await f.async('string'), 'application/xml');
      if (d.getElementsByTagName('parsererror').length) throw new Error('XML inválido: ' + path);
      this.docs[path] = d;
      return d;
    }
    tocar(path) { this.sucios.add(path); }
    nuevo(path, doc) { this.docs[path] = doc; this.sucios.add(path); }
    borrar(path) { this.zip.remove(path); delete this.docs[path]; this.sucios.delete(path); }
    existe(path) { return !!this.zip.file(path) || !!this.docs[path]; }
    guardarXml() {
      const ser = new XMLSerializer();
      this.sucios.forEach(p => {
        let s = ser.serializeToString(this.docs[p]);
        if (!/^<\?xml/.test(s)) s = XML_DECL + s;
        this.zip.file(p, s);
      });
      this.sucios.clear();
    }
    static relsDe(path) { const i = path.lastIndexOf('/'); return path.slice(0, i) + '/_rels/' + path.slice(i + 1) + '.rels'; }
    static resolver(base, target) {
      if (target.charAt(0) === '/') return target.slice(1);
      const partes = base.split('/'); partes.pop();
      target.split('/').forEach(s => { if (s === '..') partes.pop(); else if (s !== '.') partes.push(s); });
      return partes.join('/');
    }
    static relativo(base, abs) {
      const b = base.split('/'); b.pop();
      const t = abs.split('/');
      let i = 0;
      while (i < b.length && i < t.length - 1 && b[i] === t[i]) i++;
      return '../'.repeat(b.length - i) + t.slice(i).join('/');
    }
    async rels(path) {
      const rp = Paquete.relsDe(path);
      let d = await this.xml(rp);
      if (!d) {
        d = new DOMParser().parseFromString(XML_DECL + '<Relationships xmlns="' + NS.rel + '"/>', 'application/xml');
        this.nuevo(rp, d);
      }
      return d;
    }
    async relMapa(path) {
      const d = await this.rels(path), m = {};
      Array.from(d.documentElement.children).forEach(r => {
        m[r.getAttribute('Id')] = { el: r, tipo: r.getAttribute('Type'), target: r.getAttribute('Target'), modo: r.getAttribute('TargetMode'),
          abs: r.getAttribute('TargetMode') === 'External' ? null : Paquete.resolver(path, r.getAttribute('Target')) };
      });
      return m;
    }
    async agregarRel(path, tipo, abs) {
      const d = await this.rels(path);
      const ids = Array.from(d.documentElement.children).map(r => parseInt((r.getAttribute('Id') || '').replace(/\D/g, ''), 10) || 0);
      const id = 'rId' + (Math.max(0, ...ids) + 1);
      const r = d.createElementNS(NS.rel, 'Relationship');
      r.setAttribute('Id', id); r.setAttribute('Type', tipo); r.setAttribute('Target', Paquete.relativo(path, abs));
      d.documentElement.appendChild(r);
      this.tocar(Paquete.relsDe(path));
      this._ref(abs, +1);
      return id;
    }
    async quitarRel(path, id) {
      const d = await this.rels(path);
      const r = Array.from(d.documentElement.children).find(x => x.getAttribute('Id') === id);
      if (!r) return;
      if (r.getAttribute('TargetMode') !== 'External') this._ref(Paquete.resolver(path, r.getAttribute('Target')), -1);
      r.parentNode.removeChild(r);
      this.tocar(Paquete.relsDe(path));
    }
    // Cuántas relaciones apuntan a cada parte: sirve para saber si una imagen
    // vieja todavía la usa otra slide antes de borrarla del paquete.
    async contarRefs() {
      this.refs = {};
      const rels = Object.keys(this.zip.files).filter(p => /\.rels$/.test(p));
      for (const rp of rels) {
        const base = rp.replace(/_rels\/([^/]+)\.rels$/, '$1');
        const d = await this.xml(rp);
        Array.from(d.documentElement.children).forEach(r => {
          if (r.getAttribute('TargetMode') === 'External') return;
          this._ref(Paquete.resolver(base, r.getAttribute('Target')), +1);
        });
      }
    }
    _ref(abs, d) { if (this.refs) this.refs[abs] = (this.refs[abs] || 0) + d; }
    async ctypes() { return this.xml('[Content_Types].xml'); }
    async override(abs, tipo) {
      const d = await this.ctypes();
      const pn = '/' + abs;
      if (Array.from(d.documentElement.children).some(o => o.getAttribute('PartName') === pn)) return;
      const o = d.createElementNS(NS.ct, 'Override');
      o.setAttribute('PartName', pn); o.setAttribute('ContentType', tipo);
      d.documentElement.appendChild(o);
      this.tocar('[Content_Types].xml');
    }
    async quitarOverride(abs) {
      const d = await this.ctypes();
      Array.from(d.documentElement.children).filter(o => o.getAttribute('PartName') === '/' + abs)
        .forEach(o => o.parentNode.removeChild(o));
      this.tocar('[Content_Types].xml');
    }
    async asegurarExtension(ext, tipo) {
      const d = await this.ctypes();
      if (Array.from(d.documentElement.children).some(o => o.localName === 'Default' && (o.getAttribute('Extension') || '').toLowerCase() === ext)) return;
      const o = d.createElementNS(NS.ct, 'Default');
      o.setAttribute('Extension', ext); o.setAttribute('ContentType', tipo);
      d.documentElement.insertBefore(o, d.documentElement.firstChild);
      this.tocar('[Content_Types].xml');
    }
    libre(patron) {                                   // 'ppt/slides/slide#.xml' → primer número libre
      let n = 1;
      const usados = new Set(Object.keys(this.zip.files).concat(Object.keys(this.docs)));
      while (usados.has(patron.replace('#', n))) n++;
      return patron.replace('#', n);
    }
  }

  // Slides en el orden de la presentación: [{ id, rid, path }].
  async function listaSlides(pk) {
    const pres = await pk.xml('ppt/presentation.xml');
    const rm = await pk.relMapa('ppt/presentation.xml');
    const lst = pres.getElementsByTagNameNS(NS.p, 'sldIdLst')[0];
    return Array.from(lst.getElementsByTagNameNS(NS.p, 'sldId')).map(e => {
      const rid = e.getAttributeNS(NS.r, 'id');
      return { id: parseInt(e.getAttribute('id'), 10), rid: rid, path: rm[rid].abs, el: e };
    });
  }

  // Duplica una slide (y sus notas) y la inserta justo después de «despuesDe».
  async function duplicarSlide(pk, src, despuesDe) {
    const nuevo = pk.libre('ppt/slides/slide#.xml');
    const doc = (await pk.xml(src.path)).cloneNode(true);
    // Id de creación propio: PowerPoint lo usa para seguir la slide.
    Array.from(doc.getElementsByTagName('p14:creationId')).forEach(e => e.setAttribute('val', String(Math.floor(Math.random() * 4e9))));
    pk.nuevo(nuevo, doc);
    const rels = (await pk.rels(src.path)).cloneNode(true);
    pk.nuevo(Paquete.relsDe(nuevo), rels);
    for (const r of Array.from(rels.documentElement.children)) {
      if (r.getAttribute('TargetMode') === 'External') continue;
      const abs = Paquete.resolver(src.path, r.getAttribute('Target'));
      if (r.getAttribute('Type') === RT + 'notesSlide') {
        const notas = pk.libre('ppt/notesSlides/notesSlide#.xml');
        pk.nuevo(notas, (await pk.xml(abs)).cloneNode(true));
        const nr = (await pk.rels(abs)).cloneNode(true);
        Array.from(nr.documentElement.children).forEach(x => {
          if (x.getAttribute('Type') === RT + 'slide') x.setAttribute('Target', Paquete.relativo(notas, nuevo));
          else if (x.getAttribute('TargetMode') !== 'External') pk._ref(Paquete.resolver(abs, x.getAttribute('Target')), +1);
        });
        pk.nuevo(Paquete.relsDe(notas), nr);
        r.setAttribute('Target', Paquete.relativo(nuevo, notas));
        pk._ref(notas, +1);
        await pk.override(notas, CT_NOTES);
      } else {
        pk._ref(abs, +1);
      }
    }
    await pk.override(nuevo, CT_SLIDE);
    const rid = await pk.agregarRel('ppt/presentation.xml', RT + 'slide', nuevo);
    const pres = await pk.xml('ppt/presentation.xml');
    const lst = pres.getElementsByTagNameNS(NS.p, 'sldIdLst')[0];
    const ids = Array.from(lst.getElementsByTagNameNS(NS.p, 'sldId')).map(e => parseInt(e.getAttribute('id'), 10));
    const el = pres.createElementNS(NS.p, 'p:sldId');
    const id = Math.max(...ids) + 1;
    el.setAttribute('id', String(id));
    el.setAttributeNS(NS.r, 'r:id', rid);
    lst.insertBefore(el, despuesDe.el.nextSibling);
    pk.tocar('ppt/presentation.xml');
    return { id: id, rid: rid, path: nuevo, el: el };
  }

  async function eliminarSlide(pk, s) {
    const rels = await pk.rels(s.path);
    for (const r of Array.from(rels.documentElement.children)) {
      if (r.getAttribute('TargetMode') === 'External') continue;
      const abs = Paquete.resolver(s.path, r.getAttribute('Target'));
      pk._ref(abs, -1);
      if (r.getAttribute('Type') === RT + 'notesSlide') {
        const nr = await pk.rels(abs);
        Array.from(nr.documentElement.children).forEach(x => {
          if (x.getAttribute('TargetMode') !== 'External' && x.getAttribute('Type') !== RT + 'slide') pk._ref(Paquete.resolver(abs, x.getAttribute('Target')), -1);
        });
        pk.borrar(Paquete.relsDe(abs)); pk.borrar(abs); await pk.quitarOverride(abs);
      }
    }
    s.el.parentNode.removeChild(s.el);
    pk.tocar('ppt/presentation.xml');
    await pk.quitarRel('ppt/presentation.xml', s.rid);
    pk.borrar(Paquete.relsDe(s.path)); pk.borrar(s.path); await pk.quitarOverride(s.path);
  }

  // ── Formas ──────────────────────────────────────────────────────
  function arbol(doc) { return doc.getElementsByTagNameNS(NS.p, 'spTree')[0]; }
  function cNvPr(el) { return el.getElementsByTagNameNS(NS.p, 'cNvPr')[0]; }
  function formas(doc) {               // formas de primer nivel del árbol
    return Array.from(arbol(doc).children).filter(e => ['sp', 'pic', 'graphicFrame', 'grpSp', 'cxnSp'].indexOf(e.localName) >= 0);
  }
  function porId(doc, id) {
    return formas(doc).find(e => { const c = cNvPr(e); return c && parseInt(c.getAttribute('id'), 10) === id; }) || null;
  }
  function xfrmDe(el) {
    const x = el.localName === 'graphicFrame' ? el.getElementsByTagNameNS(NS.p, 'xfrm')[0] : el.getElementsByTagNameNS(NS.a, 'xfrm')[0];
    if (!x) return null;
    const off = x.getElementsByTagNameNS(NS.a, 'off')[0], ext = x.getElementsByTagNameNS(NS.a, 'ext')[0];
    if (!off || !ext) return null;
    return { el: x, off: off, ext: ext, x: +off.getAttribute('x'), y: +off.getAttribute('y'), cx: +ext.getAttribute('cx'), cy: +ext.getAttribute('cy') };
  }
  function textoForma(el) {
    return Array.from(el.getElementsByTagNameNS(NS.a, 'p')).map(textoParrafo).join('\n');
  }
  function runsDe(p) { return Array.from(p.children).filter(e => e.localName === 'r'); }
  function tDe(r) { return r.getElementsByTagNameNS(NS.a, 't')[0]; }
  function textoParrafo(p) { return runsDe(p).map(r => (tDe(r) || {}).textContent || '').join(''); }

  // Cuadrado rojo encima del elemento (o en el centro de la slide), como
  // figura propia y editable. descr lleva el motivo (texto alternativo).
  function marcar(doc, el, motivo, tam) {
    const T = arbol(doc);
    let cx, cy;
    const x = el && xfrmDe(el);
    if (x) { cx = x.x + x.cx / 2; cy = x.y + x.cy / 2; } else { cx = tam.cx / 2; cy = tam.cy / 2; }
    const ids = Array.from(doc.getElementsByTagNameNS(NS.p, 'cNvPr')).map(c => parseInt(c.getAttribute('id'), 10) || 0);
    const id = Math.max(1, ...ids) + 1;
    const L = LADO_MARCA;
    const xml = '<p:sp xmlns:p="' + NS.p + '" xmlns:a="' + NS.a + '"><p:nvSpPr><p:cNvPr id="' + id + '" name="Revisar manualmente ' + id +
      '" descr="' + esc(motivo).replace(/"/g, '&quot;') + '"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="' +
      Math.round(cx - L / 2) + '" y="' + Math.round(cy - L / 2) + '"/><a:ext cx="' + L + '" cy="' + L + '"/></a:xfrm>' +
      '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="' + ROJO + '"/></a:solidFill><a:ln><a:noFill/></a:ln>' +
      '</p:spPr><p:txBody><a:bodyPr rtlCol="0" anchor="ctr"/><a:lstStyle/><a:p><a:endParaRPr lang="es-CL"/></a:p></p:txBody></p:sp>';
    const sp = new DOMParser().parseFromString(xml, 'application/xml').documentElement;
    T.appendChild(doc.importNode(sp, true));
  }

  // ════════════════════════════════════════════════════════════════
  // 3. IMÁGENES
  // ════════════════════════════════════════════════════════════════

  async function medirImagen(blob) {
    const bmp = await createImageBitmap(blob);
    const out = { w: bmp.width, h: bmp.height, hdr: finEncabezado(bmp, bmp.width, bmp.height) };
    if (bmp.close) bmp.close();
    return out;
  }

  // Encuadre de la imagen nueva: el mismo recorte de la vieja (encabezado,
  // nota al pie y bordes, medidos en px del panel) dentro del mismo marco.
  // Si con el contenido nuevo la proporción ya no calza con el marco (una
  // tabla con más filas), la imagen se achica dentro del marco, arriba y al
  // centro, en vez de deformarse o de perder filas.
  function encuadre(viejo, nuevo, marco) {
    const rw = nuevo.w / viejo.w;
    const rh = (viejo.hdr && nuevo.hdr) ? nuevo.hdr / viejo.hdr : rw;
    const r = Math.abs(rh - rw) / rw > 0.03 ? rh : rw;
    const c = viejo.crop;
    const topV = c.t * viejo.h;
    let top;
    if (viejo.hdr && topV >= viejo.hdr - 0.01 * viejo.h) top = nuevo.hdr + (topV - viejo.hdr) * r;
    else if (!viejo.hdr && nuevo.hdr) top = nuevo.hdr;
    else top = topV * r;
    let bot = c.b * viejo.h * r, izq = c.l * viejo.w * r, der = c.r * viejo.w * r;
    top = Math.max(0, top); bot = Math.max(0, bot); izq = Math.max(0, izq); der = Math.max(0, der);
    let vw = nuevo.w - izq - der, vh = nuevo.h - top - bot;
    if (vw < 10 || vh < 10) { top = nuevo.hdr; bot = 0; izq = 0; der = 0; vw = nuevo.w; vh = nuevo.h - top; }
    const crop = { l: izq / nuevo.w, t: top / nuevo.h, r: der / nuevo.w, b: bot / nuevo.h };
    const aV = vw / vh, aM = marco.cx / marco.cy;
    const mismo = { x: marco.x, y: marco.y, cx: marco.cx, cy: marco.cy };
    if (Math.abs(aV / aM - 1) <= TOL_ASPECTO) return Object.assign({ crop: crop, ajuste: null }, mismo);
    // Preferido: el marco queda exactamente igual y la imagen se encoge dentro
    // de él con un recorte «negativo» (márgenes en blanco). Más alta que el
    // marco: márgenes a los lados. Más baja: margen abajo, sólo si abajo no se
    // estaba cortando una nota al pie (un recorte no puede saltarse píxeles).
    if (aV < aM) {
      const pad = (vh * aM - vw) / 2;
      return Object.assign({ crop: { l: (izq - pad) / nuevo.w, t: crop.t, r: (der - pad) / nuevo.w, b: crop.b }, relleno: true,
        ajuste: 'más alta que el marco: ancho al ' + Math.round(vw / (vw + 2 * pad) * 100) + '%, márgenes laterales en blanco' }, mismo);
    }
    if (bot < 0.004 * nuevo.h) {
      const extra = vw / aM - vh;
      return Object.assign({ crop: { l: crop.l, t: crop.t, r: crop.r, b: (bot - extra) / nuevo.h }, relleno: true,
        ajuste: 'más baja que el marco: alto al ' + Math.round(vh / (vh + extra) * 100) + '%, margen inferior en blanco' }, mismo);
    }
    const s = Math.min(marco.cx / vw, marco.cy / vh);
    const cx = Math.round(vw * s), cy = Math.round(vh * s);
    return { crop: crop, x: Math.round(marco.x + (marco.cx - cx) / 2), y: marco.y, cx: cx, cy: cy,
      ajuste: cx < marco.cx ? 'más alta que el marco: ancho al ' + Math.round(cx / marco.cx * 100) + '%' : 'más baja que el marco: alto al ' + Math.round(cy / marco.cy * 100) + '%' };
  }

  function leerCrop(pic) {
    const s = pic.getElementsByTagNameNS(NS.a, 'srcRect')[0];
    const v = k => s && s.getAttribute(k) ? parseInt(s.getAttribute(k), 10) / 100000 : 0;
    return { l: v('l'), t: v('t'), r: v('r'), b: v('b') };
  }
  function ponerCrop(doc, pic, crop) {
    const bf = pic.getElementsByTagNameNS(NS.p, 'blipFill')[0];
    let s = bf.getElementsByTagNameNS(NS.a, 'srcRect')[0];
    if (!s) {
      s = doc.createElementNS(NS.a, 'a:srcRect');
      const blip = bf.getElementsByTagNameNS(NS.a, 'blip')[0];
      bf.insertBefore(s, blip.nextSibling);
    }
    ['l', 't', 'r', 'b'].forEach(k => {
      const v = Math.round(crop[k] * 100000);
      if (v) s.setAttribute(k, String(v)); else s.removeAttribute(k);
    });
  }

  let _nImg = 0;
  async function reemplazarImagen(pk, slide, doc, pic, png, informe, etiqueta) {
    const blip = pic.getElementsByTagNameNS(NS.a, 'blip')[0];
    const ridV = blip.getAttributeNS(NS.r, 'embed');
    const rm = await pk.relMapa(slide.path);
    const viejoAbs = rm[ridV] && rm[ridV].abs;
    if (!viejoAbs || !pk.zip.file(viejoAbs)) throw new Error('la imagen original no está en el paquete');
    const viejo = await medirImagen(await pk.zip.file(viejoAbs).async('blob'));
    viejo.crop = leerCrop(pic);
    const x = xfrmDe(pic);
    const e = encuadre(viejo, png, x);
    const nuevoAbs = pk.libre('ppt/media/imagen_panel_' + (++_nImg) + '_#.png');
    pk.zip.file(nuevoAbs, png.blob, { binary: true, compression: 'STORE' });
    const rid = await pk.agregarRel(slide.path, RT + 'image', nuevoAbs);
    blip.setAttributeNS(NS.r, 'r:embed', rid);
    ponerCrop(doc, pic, e.crop);
    x.off.setAttribute('x', String(e.x)); x.off.setAttribute('y', String(e.y));
    x.ext.setAttribute('cx', String(e.cx)); x.ext.setAttribute('cy', String(e.cy));
    // Si se achicó dentro del marco, el espacio que queda es blanco y no deja
    // ver lo que hubiera detrás.
    if (e.ajuste) {
      const spPr = pic.getElementsByTagNameNS(NS.p, 'spPr')[0];
      if (spPr && !Array.from(spPr.children).some(c => /Fill$/.test(c.localName))) {
        const geom = Array.from(spPr.children).find(c => c.localName === 'prstGeom' || c.localName === 'custGeom');
        const f = doc.createElementNS(NS.a, 'a:solidFill');
        const cl = doc.createElementNS(NS.a, 'a:srgbClr'); cl.setAttribute('val', 'FFFFFF'); f.appendChild(cl);
        spPr.insertBefore(f, geom ? geom.nextSibling : null);
      }
      informe.ajustes.push(etiqueta + ': imagen ' + e.ajuste + ' (sin deformar)');
    }
    if (!Array.from(doc.getElementsByTagNameNS(NS.a, 'blip')).some(b => b.getAttributeNS(NS.r, 'embed') === ridV)) {
      await pk.quitarRel(slide.path, ridV);
      pk._viejas = pk._viejas || new Set(); pk._viejas.add(viejoAbs);
    }
    pk.tocar(slide.path);
  }

  async function quitarForma(pk, slide, doc, el) {
    const rids = Array.from(el.getElementsByTagNameNS(NS.a, 'blip')).map(b => b.getAttributeNS(NS.r, 'embed'));
    const rm = await pk.relMapa(slide.path);
    el.parentNode.removeChild(el);
    for (const rid of rids) {
      if (!Array.from(doc.getElementsByTagNameNS(NS.a, 'blip')).some(b => b.getAttributeNS(NS.r, 'embed') === rid)) {
        pk._viejas = pk._viejas || new Set(); if (rm[rid]) pk._viejas.add(rm[rid].abs);
        await pk.quitarRel(slide.path, rid);
      }
    }
    pk.tocar(slide.path);
  }

  // ════════════════════════════════════════════════════════════════
  // 4. TEXTOS
  // ════════════════════════════════════════════════════════════════

  // Número escrito en el deck → valor (para no reescribir una cifra que no
  // cambió aunque esté escrita con otro formato).
  function aNumero(s) {
    const t = String(s).replace(/[−–]/g, '-');
    if (!/\d/.test(t)) return null;
    const neg = /^\s*[-(]|MM\$\s*-|-\s*MM\$/.test(t);
    let n = t.replace(/[^\d,.]/g, '');
    n = n.replace(/\./g, '').replace(',', '.');
    const v = parseFloat(n);
    return isNaN(v) ? null : (neg ? -v : v);
  }
  function mismoValor(viejo, nuevo) {
    if (viejo === nuevo) return true;
    if (/[A-Za-zÁÉÍÓÚáéíóúñÑ]{3,}/.test(String(nuevo).replace(/MM\$/g, ''))) return false;   // palabras: se comparan tal cual
    const a = aNumero(viejo), b = aNumero(nuevo);
    if (a == null || b == null) return false;
    const dec = (String(nuevo).split(',')[1] || '').replace(/\D/g, '').length;
    return Math.abs(a - b) < Math.pow(10, -dec) / 2 + 1e-9 && /%/.test(viejo) === /%/.test(nuevo);
  }

  // Reescribe un párrafo dejando cada tramo (run) en su lugar con su formato:
  // un valor nuevo va al tramo donde empezaba el valor viejo; los tramos que
  // quedan vacíos se eliminan. Saltos de línea y campos no se tocan.
  function reescribir(p, txt, mapa, cambios) {
    const runs = runsDe(p);
    const nuevos = runs.map(() => '');
    let cur = 0;
    const lit = (a, b) => { for (let j = a; j < b; j++) nuevos[mapa[j]] += txt[j]; };
    cambios.sort((x, y) => x.a - y.a).forEach(c => {
      lit(cur, c.a);
      const src = c.a < mapa.length ? mapa[c.a] : mapa[mapa.length - 1];
      nuevos[src] += c.v;
      cur = c.b;
    });
    lit(cur, txt.length);
    runs.forEach((r, i) => {
      if (nuevos[i] === '' && runs.length > 1) { r.parentNode.removeChild(r); return; }
      const t = tDe(r);
      if (t.textContent !== nuevos[i]) {
        t.textContent = nuevos[i];
        if (/^\s|\s$/.test(nuevos[i])) t.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
      }
    });
  }

  // Aplica una regla a un párrafo. Devuelve la lista de cambios «viejo → nuevo».
  function aplicarRegla(p, regla, H, ctx) {
    const runs = runsDe(p);
    let txt = '', mapa = [];
    runs.forEach((r, i) => { const t = (tDe(r) || {}).textContent || ''; txt += t; for (let k = 0; k < t.length; k++) mapa.push(i); });
    const re = new RegExp(regla.re.source, regla.re.flags.replace('d', '') + 'd');
    const m = re.exec(txt);
    if (!m) return null;
    // Una frase sin cifras que depende de los datos («X concentra la mayor parte…»).
    if (regla.verificar && !regla.verificar(H)) throw new Error('la frase ya no es cierta con los datos actuales');
    ctx.grupos = m.groups || {};            // lo escrito hoy en la frase (p. ej. los clientes que nombra)
    const cambios = [], log = [];
    Object.keys(regla.g || {}).forEach(g => {
      const ix = m.indices.groups && m.indices.groups[g];
      if (!ix) return;
      const viejo = txt.slice(ix[0], ix[1]);
      let v = regla.g[g](H, ctx.idx, viejo, ctx);
      if (v == null || (typeof v === 'number' && !isFinite(v))) throw new Error('sin dato para «' + g + '»');
      v = String(v);
      if (mismoValor(viejo, v)) return;
      cambios.push({ a: ix[0], b: ix[1], v: v });
      log.push(viejo + ' → ' + v);
    });
    if (cambios.length) reescribir(p, txt, mapa, cambios);
    return log;
  }

  // Bullets y título de una slide según su juego de reglas.
  function actualizarTextos(doc, R, H, info, etiqueta) {
    const marcas = [];
    const ctxBase = { previos: [] };
    const cajas = formas(doc).filter(e => e.localName === 'sp' && e.getElementsByTagNameNS(NS.p, 'txBody').length);
    // Nombres que el usuario ya escribió en la slide: si un cliente sigue en
    // el ranking, conserva cómo lo escribió.
    cajas.forEach(sp => Array.from(sp.getElementsByTagNameNS(NS.a, 'p')).forEach(p => {
      const t = textoParrafo(p);
      (R.bullets || []).forEach(rg => {
        const m = rg.re.exec(t);
        if (m && m.groups) Object.keys(m.groups).forEach(g => { if (/^nom/.test(g) && m.groups[g]) ctxBase.previos.push(m.groups[g].trim()); });
      });
    }));
    H._previos = ctxBase.previos;
    cajas.forEach(sp => {
      const pars = Array.from(sp.getElementsByTagNameNS(NS.a, 'p')).filter(p => textoParrafo(p).trim());
      if (!pars.length) return;
      const cont = {};
      let problema = null, tocada = false;
      pars.forEach(p => {
        const t = textoParrafo(p).trim();
        if (R.titulo && R.titulo.re.test(t)) {
          try {
            const log = aplicarRegla(p, R.titulo, H, Object.assign({ idx: 0 }, ctxBase));
            if (log && log.length) info.cambios.push(etiqueta + ' título: ' + log.join('; '));
            tocada = true;
          } catch (e) { problema = problema || ('título: ' + e.message); }
          return;
        }
        const regla = (R.bullets || []).find(rg => rg.re.test(t));
        if (regla) {
          tocada = true;
          const idx = regla.lista ? (cont[regla.lista] = (cont[regla.lista] || 0) + 1) - 1 : 0;
          try {
            const log = aplicarRegla(p, regla, H, Object.assign({ idx: idx }, ctxBase));
            if (log && log.length) info.cambios.push(etiqueta + ': ' + log.join('; '));
          } catch (e) {
            problema = problema || ('sin dato para actualizar: «' + t.slice(0, 90) + '…» (' + e.message + ')');
          }
          return;
        }
        if ((R.fijos || []).some(f => f.test(t))) return;
        if ((R.manuales || []).some(f => f.test(t))) { problema = problema || ('frase escrita a mano: «' + t.slice(0, 90) + '…»'); return; }
        // Etiquetas y títulos sueltos no son bullets.
        if (pars.length === 1 && (t.length < 60 || xfrmDe(sp) && xfrmDe(sp).y < 700000)) return;
        problema = problema || ('frase sin regla automática: «' + t.slice(0, 90) + '…»');
      });
      if (problema && (tocada || pars.length > 1 || textoForma(sp).length >= 60)) marcas.push({ el: sp, motivo: problema });
    });
    return marcas;
  }

  // ════════════════════════════════════════════════════════════════
  // 5. GENERACIÓN
  // ════════════════════════════════════════════════════════════════

  function cargarJSZip() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    return new Promise((ok, mal) => {
      const s = document.createElement('script');
      s.src = JSZIP_URL; s.onload = () => ok(window.JSZip);
      s.onerror = () => mal(new Error('No se pudo cargar JSZip (sin conexión a internet)'));
      document.head.appendChild(s);
    });
  }

  async function plantillaPorDefecto() {
    const url = encodeURI(window.PPT_CONFIG.plantilla);
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return { nombre: window.PPT_CONFIG.plantilla, datos: await r.arrayBuffer() };
  }

  function lunesSiguiente(iso) {
    const d = new Date((iso || new Date().toISOString().slice(0, 10)) + 'T12:00:00');
    do { d.setDate(d.getDate() + 1); } while (d.getDay() !== 1);
    return d.toISOString().slice(0, 10);
  }

  async function generar(opts) {
    const CFG = window.PPT_CONFIG;
    const av = opts.avance || (() => {});
    const informe = { cambios: [], manual: [], ajustes: [], errores: [], secciones: [], imagenes: 0 };
    const JSZip = await cargarJSZip();

    av('Abriendo la plantilla…');
    const zip = await JSZip.loadAsync(opts.plantilla.datos);
    const pk = new Paquete(zip);
    await pk.contarRefs();
    const pres = await pk.xml('ppt/presentation.xml');
    const sz = pres.getElementsByTagNameNS(NS.p, 'sldSz')[0];
    const tam = { cx: +sz.getAttribute('cx'), cy: +sz.getAttribute('cy') };
    let slides = await listaSlides(pk);
    const porSld = {};
    slides.forEach((s, i) => { s.n = i + 1; porSld[s.id] = s; });

    // Qué exportables hacen falta.
    const claves = [];
    CFG.slides.forEach(s => (s.imagenes || []).forEach(im => { if (claves.indexOf(im.cap) < 0) claves.push(im.cap); }));
    (CFG.secciones || []).forEach(s => { if (claves.indexOf(s.cap) < 0) claves.push(s.cap); });
    const cap = await capturar(opts.solo ? claves.filter(k => opts.solo.indexOf(k) >= 0) : claves, av, opts.soloTablas);
    Object.keys(cap.errores).forEach(k => informe.errores.push('Exportable «' + k + '»: ' + cap.errores[k]));

    av('Calculando las cifras de los bullets…');
    let H = {};
    try { H = window.pptHechos ? window.pptHechos(cap, opts) : {}; } catch (e) { informe.errores.push('Cálculo de cifras: ' + e.message); }
    (H._errores ? Object.keys(H._errores) : []).forEach(k => informe.errores.push('Cifras «' + k + '»: ' + H._errores[k]));

    const marcasPorSlide = new Map();
    const pendiente = (s, el, motivo) => {
      if (!marcasPorSlide.has(s.path)) marcasPorSlide.set(s.path, []);
      const L = marcasPorSlide.get(s.path);
      if (!L.some(m => m.el === el)) L.push({ el: el, motivo: motivo });
      informe.manual.push('Slide ' + s.n + (el ? ' · ' + ((cNvPr(el) || {}).getAttribute ? cNvPr(el).getAttribute('name') : '') : ' completa') + ': ' + motivo);
    };

    // ── Slides normales ──
    let i = 0;
    for (const sc of CFG.slides) {
      i++;
      av('Actualizando slides (' + i + ' de ' + CFG.slides.length + ')…');
      const s = porSld[sc.id];
      if (!s) { informe.errores.push('No está en la plantilla la slide ' + sc.n + ' («' + sc.titulo + '», id ' + sc.id + ')'); continue; }
      const doc = await pk.xml(s.path);
      const tituloOk = !sc.titulo || formas(doc).slice(0, 4).concat(formas(doc)).some(e => textoForma(e).replace(/\s+/g, ' ').indexOf(sc.titulo.replace(/\s+/g, ' ')) >= 0 ||
        textoForma(e).replace(/\s+/g, '').indexOf(sc.titulo.replace(/\s+/g, '')) >= 0);
      if (!tituloOk) {
        informe.errores.push('Slide ' + s.n + ': el título no calza con «' + sc.titulo + '»; no se tocó');
        pendiente(s, null, 'La slide no calza con el mapeo (se esperaba «' + sc.titulo + '»)');
        continue;
      }
      for (const im of (sc.imagenes || [])) {
        const pic = porId(doc, im.pic);
        const et = 'Slide ' + s.n + ' (' + im.cap + ')';
        const pngs = cap.imagenes[im.cap];
        if (!pic) { informe.errores.push(et + ': no se encontró la imagen id ' + im.pic); continue; }
        if (!pngs || !pngs.length) { pendiente(s, pic, 'No se pudo exportar «' + im.cap + '»: ' + (cap.errores[im.cap] || 'sin imagen')); continue; }
        try {
          await reemplazarImagen(pk, s, doc, pic, pngs[0], informe, et);
          informe.imagenes++;
          for (const o of (im.ocultas || [])) { const el = porId(doc, o); if (el) await quitarForma(pk, s, doc, el); }
        } catch (e) { pendiente(s, pic, 'No se pudo reemplazar la imagen: ' + e.message); }
      }
      if (sc.reglas) {
        const R = (window.PPT_REGLAS || {})[sc.reglas];
        if (!R) informe.errores.push('Slide ' + s.n + ': no hay reglas «' + sc.reglas + '»');
        else {
          try {
            actualizarTextos(doc, R, H, informe, 'Slide ' + s.n).forEach(m => pendiente(s, m.el, m.motivo));
          } catch (e) { informe.errores.push('Slide ' + s.n + ' textos: ' + e.message); }
        }
        pk.tocar(s.path);
      }
      (sc.manual || []).forEach(m => {
        if (m.forma === 'slide') pendiente(s, null, m.motivo);
        else { const el = porId(doc, m.forma); pendiente(s, el, m.motivo); }
      });
    }

    // ── Secciones con número variable de slides ──
    for (const sec of (CFG.secciones || [])) {
      av('Armando la sección ' + sec.nombre + '…');
      const pngs = cap.imagenes[sec.cap];
      let mias = sec.slides.map(id => porSld[id]).filter(Boolean);
      if (!mias.length) { informe.errores.push('Sección ' + sec.nombre + ': sus slides no están en la plantilla'); continue; }
      const tpl = { pic: sec.pic[mias[0].id] };
      if (!pngs) {
        mias.forEach(s => pendiente(s, null, 'No se pudo exportar ' + sec.nombre + ': ' + (cap.errores[sec.cap] || 'sin imagen')));
        informe.secciones.push(sec.nombre + ': sin exportar; quedaron las ' + mias.length + ' slides de la plantilla marcadas');
        continue;
      }
      const N = pngs.length;
      // Faltan slides: se duplica la última de la sección, con su imagen y su recorte.
      while (mias.length < N) {
        const base = mias[mias.length - 1];
        const d = await duplicarSlide(pk, base, mias[mias.length - 1]);
        sec.pic[d.id] = sec.pic[base.id];
        if (sec.ocultas && sec.ocultas[base.id]) sec.ocultas[d.id] = sec.ocultas[base.id];
        mias.push(d);
      }
      // Sobran: se eliminan desde el final.
      while (mias.length > N) await eliminarSlide(pk, mias.pop());
      for (let k = 0; k < mias.length; k++) {
        const s = mias[k];
        const doc = await pk.xml(s.path);
        const pic = porId(doc, sec.pic[s.id] || tpl.pic);
        if (!pic) { pendiente(s, null, sec.nombre + ': no se encontró la imagen de la parte ' + (k + 1)); continue; }
        try {
          await reemplazarImagen(pk, s, doc, pic, pngs[k], informe, sec.nombre + ' parte ' + (k + 1));
          informe.imagenes++;
          for (const o of ((sec.ocultas || {})[s.id] || [])) { const el = porId(doc, o); if (el) await quitarForma(pk, s, doc, el); }
        } catch (e) { pendiente(s, pic, sec.nombre + ' parte ' + (k + 1) + ': ' + e.message); }
      }
      informe.secciones.push(sec.nombre + ': ' + N + (N === 1 ? ' slide' : ' slides') + ' (la plantilla traía ' + sec.slides.length + ')');
    }

    // Números de slide finales para el informe y las marcas.
    slides = await listaSlides(pk);
    const nPorPath = {};
    slides.forEach((s, k) => { nPorPath[s.path] = k + 1; });
    for (const [path, L] of marcasPorSlide) {
      if (!pk.existe(path)) continue;
      const doc = await pk.xml(path);
      L.forEach(m => marcar(doc, m.el, m.motivo, tam));
      pk.tocar(path);
    }

    // Portada y nombre del archivo con la fecha del comité.
    av('Guardando…');
    // Imágenes viejas que ya nadie usa.
    (pk._viejas || new Set()).forEach(abs => { if (!pk.refs[abs]) pk.borrar(abs); });
    // Cantidad de slides en las propiedades del documento.
    try {
      const app = await pk.xml('docProps/app.xml');
      const sl = app && app.getElementsByTagName('Slides')[0];
      if (sl) { sl.textContent = String(slides.length); pk.tocar('docProps/app.xml'); }
    } catch (e) { /* opcional */ }
    pk.guardarXml();
    // Lo que no cambió sale con su compresión original, sin volver a
    // comprimirlo (JSZip reutiliza los bytes tal cual): así guardar no toma
    // minutos con un deck de 80 MB. Lo nuevo: XML comprimido, imágenes tal cual.
    zip.forEach((ruta, f) => {
      const orig = f._data && f._data.compression;
      if (orig && orig.magic) f.options.compression = orig.magic === '\x08\x00' ? 'DEFLATE' : 'STORE';
      else f.options.compression = /\.(png|jpe?g|gif|emf|wmf|mp4|m4a|xlsx|xlsb|fntdata)$/i.test(ruta) ? 'STORE' : 'DEFLATE';
    });
    const blob = await zip.generateAsync({ type: 'blob', compressionOptions: { level: 6 },
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
      m => { const p = Math.floor(m.percent / 10) * 10; if (p !== pk._pct) { pk._pct = p; av('Guardando… ' + p + '%'); } });
    informe.slides = slides.length;
    informe.nPorPath = nPorPath;
    return { blob: blob, informe: informe, capturas: cap, hechos: H };
  }

  // ════════════════════════════════════════════════════════════════
  // 6. VENTANA DEL BOTÓN
  // ════════════════════════════════════════════════════════════════

  let _plantilla = null;

  function nombreSalida(fecha) {
    return window.PPT_CONFIG.salida.replace('AAAAMMDD', fecha.replace(/-/g, ''));
  }

  function descargar(blob, nombre) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function informeTexto(inf, nombre, plantilla) {
    const L = ['PowerPoint generado: ' + nombre, 'Plantilla: ' + plantilla, 'Datos del panel al: ' + ((window.APP_DATA || {}).hoy || '—'),
      'Slides: ' + inf.slides + ' · imágenes actualizadas: ' + inf.imagenes + ' · cifras cambiadas: ' + inf.cambios.length, ''];
    const sec = (t, a) => { L.push('== ' + t + ' (' + a.length + ') =='); a.forEach(x => L.push('- ' + x)); L.push(''); };
    sec('Secciones de visitas', inf.secciones);
    sec('Marcados con cuadrado rojo (revisar a mano)', inf.manual);
    sec('Errores', inf.errores);
    sec('Imágenes achicadas dentro de su marco', inf.ajustes);
    sec('Cifras actualizadas', inf.cambios);
    return L.join('\r\n');
  }

  function abrir() {
    let m = document.getElementById('ppt-modal');
    if (m) { m.style.display = 'flex'; return; }
    m = document.createElement('div');
    m.id = 'ppt-modal';
    m.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(0,20,50,.55);display:flex;align-items:center;justify-content:center;font-family:Roboto,sans-serif';
    const hoy = (window.APP_DATA || {}).hoy;
    m.innerHTML =
      '<div style="background:#fff;border-radius:8px;width:min(560px,94vw);max-height:90vh;overflow:auto;box-shadow:0 12px 48px rgba(0,0,0,.35)">' +
      '<div style="background:#002D73;color:#fff;padding:.8rem 1.1rem;border-radius:8px 8px 0 0;display:flex;align-items:center">' +
      '<strong style="font-size:.85rem">Generar PowerPoint del comité</strong>' +
      '<button id="ppt-cerrar" style="margin-left:auto;background:none;border:none;color:#fff;font-size:1.1rem;cursor:pointer" title="Cerrar">×</button></div>' +
      '<div style="padding:1rem 1.1rem;font-size:.72rem;color:#222;line-height:1.55">' +
      '<p style="margin:0 0 .7rem">Toma una copia de la presentación del comité y actualiza sus imágenes y cifras con los datos del panel ' +
      '(datos al <strong>' + esc(hoy || '—') + '</strong>). Lo que no sale del panel queda igual, con un <strong style="color:#C00000">cuadrado rojo</strong> encima para revisarlo. ' +
      'La plantilla no se modifica.</p>' +
      '<div style="display:grid;grid-template-columns:auto 1fr;gap:.45rem .7rem;align-items:center;margin-bottom:.8rem">' +
      '<span style="color:#555">Plantilla</span><span><span id="ppt-pl-nom" style="font-weight:700">' + esc(window.PPT_CONFIG.plantilla) + '</span> ' +
      '<label style="color:#0A5C8C;cursor:pointer;text-decoration:underline;margin-left:.4rem">elegir otra…<input id="ppt-file" type="file" accept=".pptx" style="display:none"></label></span>' +
      '<span style="color:#555">Fecha del comité</span><span><input id="ppt-fecha" type="date" value="' + lunesSiguiente(hoy) + '" style="font-size:.72rem;padding:.15rem .3rem"> ' +
      '<span style="color:#777">(portada y nombre del archivo)</span></span></div>' +
      '<button id="ppt-go" style="background:#002D73;color:#fff;border:none;border-radius:5px;padding:.5rem 1.1rem;font-size:.75rem;font-weight:700;cursor:pointer">Generar PowerPoint</button>' +
      '<div id="ppt-estado" style="margin-top:.8rem;color:#333"></div>' +
      '<div id="ppt-res" style="margin-top:.6rem"></div>' +
      '</div></div>';
    document.body.appendChild(m);
    m.querySelector('#ppt-cerrar').onclick = () => { if (!PPT.ocupado) m.style.display = 'none'; };
    m.querySelector('#ppt-file').onchange = async ev => {
      const f = ev.target.files[0];
      if (!f) return;
      _plantilla = { nombre: f.name, datos: await f.arrayBuffer() };
      m.querySelector('#ppt-pl-nom').textContent = f.name;
      m.dataset.plantilla = 'lista';
    };
    m.querySelector('#ppt-go').onclick = () => ejecutar();
  }

  async function ejecutar() {
    if (PPT.ocupado) return;
    const m = document.getElementById('ppt-modal');
    const est = m.querySelector('#ppt-estado'), res = m.querySelector('#ppt-res'), go = m.querySelector('#ppt-go');
    const av = t => { est.textContent = t; console.info('[PPT] ' + t); };
    res.innerHTML = '';
    PPT.ocupado = true; go.disabled = true; go.style.opacity = '.5';
    const t0 = Date.now();
    try {
      if (!_plantilla) {
        av('Buscando la plantilla junto al panel…');
        try { _plantilla = await plantillaPorDefecto(); } catch (e) {
          av('');
          res.innerHTML = '<div style="color:#C00000">No se pudo leer «' + esc(window.PPT_CONFIG.plantilla) + '» junto al panel (' + esc(e.message) +
            '). Usa «elegir otra…» para seleccionarla y vuelve a pulsar Generar.</div>';
          return;
        }
      }
      const fecha = m.querySelector('#ppt-fecha').value || lunesSiguiente((window.APP_DATA || {}).hoy);
      const nombre = nombreSalida(fecha);
      const r = await PPT.generar({ plantilla: _plantilla, fechaComite: fecha, avance: av });
      descargar(r.blob, nombre);
      const txt = informeTexto(r.informe, nombre, _plantilla.nombre);
      PPT.ultimo = r;
      const I = r.informe;
      av('Listo en ' + Math.round((Date.now() - t0) / 1000) + ' s: se descargó ' + nombre + '.');
      res.innerHTML = '<div style="background:#F3F6FA;border-radius:6px;padding:.6rem .75rem;font-size:.68rem">' +
        '<div><strong>' + I.slides + '</strong> slides · <strong>' + I.imagenes + '</strong> imágenes actualizadas · <strong>' + I.cambios.length + '</strong> bullets o títulos con cifras nuevas</div>' +
        I.secciones.map(s => '<div>' + esc(s) + '</div>').join('') +
        '<div><strong style="color:#C00000">' + I.manual.length + '</strong> elementos marcados en rojo para revisar a mano' +
        (I.errores.length ? ' · <strong style="color:#C00000">' + I.errores.length + '</strong> avisos' : '') + '</div>' +
        '<button id="ppt-inf" style="margin-top:.45rem;font-size:.64rem;padding:.2rem .6rem;border:1px solid #0A5C8C;background:#fff;color:#0A5C8C;border-radius:4px;cursor:pointer">Descargar informe (.txt)</button></div>';
      res.querySelector('#ppt-inf').onclick = () => descargar(new Blob(['﻿' + txt], { type: 'text/plain;charset=utf-8' }), nombre.replace(/\.pptx$/i, '') + ' - informe.txt');
    } catch (e) {
      console.error('Generar PowerPoint:', e);
      av('');
      res.innerHTML = '<div style="color:#C00000">Error: ' + esc(e.message) + '</div>';
    } finally {
      PPT.ocupado = false; go.disabled = false; go.style.opacity = '';
    }
  }

  const PPT = window.PPT_GEN = { abrir: abrir, generar: generar, capturar: capturar, encuadre: encuadre, finEncabezado: finEncabezado,
    _internos: { Paquete: Paquete, listaSlides: listaSlides, duplicarSlide: duplicarSlide, eliminarSlide: eliminarSlide, aNumero: aNumero, mismoValor: mismoValor } };
  window.pptGenerar = abrir;
})();
