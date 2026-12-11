// ═══════════════════════════════════════════════════════════════
// hoja_visitas.js — Visitas Ejecutivos
// Depende de: datos.js (APP_DATA), utils.js
// ═══════════════════════════════════════════════════════════════

let _chVisMes=null,_chVisTipo=null,_chVisAnual=null,_chVisTopEg=null,_chVisTopCr=null;
let visFiltEje='ambos';
let visCliEje='ambos';
let _chVisCliBar=null,_chVisCliMensual=null;
let _chVisBusca=null;

function initVisitas(){
  const v=APP_DATA.visitas;
  // Ejecutivos derivados dinámicamente de los datos
  const _ejes=Object.keys(v.resumen||{});
  const _ejeA=_ejes[0]||'';const _ejeB=_ejes[1]||'';
  const _rngLbl='Ene-'+MES_CORTE_NOMBRE;
  ['vis-eg-26-lbl','vis-cr-26-lbl'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=ANO_ACTUAL+' ('+_rngLbl+')';});
  ['vis-eg-25-lbl','vis-cr-25-lbl'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=(ANO_ACTUAL-1)+' ('+_rngLbl+')';});
  const _tit=document.getElementById('vis-anual-tit');if(_tit)_tit.textContent='Total Visitas '+(ANO_ACTUAL-1)+' vs '+ANO_ACTUAL+' ('+_rngLbl+')';
  const _climes=document.getElementById('vis-cli-mes-lbl');if(_climes)_climes.textContent='📅 Visitas Mensuales '+ANO_ACTUAL+' · '+_rngLbl;

  const re=v.resumen[_ejeA]||{};
  document.getElementById('vis-eg-tot').textContent=re.total||0;
  document.getElementById('vis-eg-26').textContent=re.tot_2026_ytd||0;
  document.getElementById('vis-eg-25').textContent=re.tot_2025_ytd_mismo||0;
  document.getElementById('vis-eg-cli').textContent=re.clientes_unicos_2026||0;
  const varEg=(re.tot_2025_ytd_mismo||0)>0?(((re.tot_2026_ytd||0)-(re.tot_2025_ytd_mismo||0))/(re.tot_2025_ytd_mismo||0)*100):0;
  document.getElementById('vis-eg-comp').innerHTML=`Productividad Ene-${MES_CORTE_NOMBRE}: <strong>${re.tot_2026_ytd||0}</strong> visitas en ${ANO_ACTUAL} vs <strong>${re.tot_2025_ytd_mismo||0}</strong> en ${ANO_ACTUAL-1} · <strong style="color:${varEg>=0?'#7DC9D6':'#FFC000'}">${varEg>=0?'+':''}${varEg.toFixed(0)}%</strong>`;

  const rc=v.resumen[_ejeB]||{};
  document.getElementById('vis-cr-tot').textContent=rc.total||0;
  document.getElementById('vis-cr-26').textContent=rc.tot_2026_ytd||0;
  document.getElementById('vis-cr-25').textContent=rc.tot_2025_ytd_mismo||0;
  document.getElementById('vis-cr-cli').textContent=rc.clientes_unicos_2026||0;
  const varCr=(rc.tot_2025_ytd_mismo||0)>0?(((rc.tot_2026_ytd||0)-(rc.tot_2025_ytd_mismo||0))/(rc.tot_2025_ytd_mismo||0)*100):0;
  document.getElementById('vis-cr-comp').innerHTML=`Productividad Ene-${MES_CORTE_NOMBRE}: <strong>${rc.tot_2026_ytd||0}</strong> visitas en ${ANO_ACTUAL} vs <strong>${rc.tot_2025_ytd_mismo||0}</strong> en ${ANO_ACTUAL-1} · <strong style="color:${varCr>=0?'#7DC9D6':'#FFC000'}">${varCr>=0?'+':''}${varCr.toFixed(0)}%</strong>`;

  const mesesVis=MESES_ABR.slice(0,MES_CORTE);
  const egVisitas=((v.mensual[_ejeA]||{})['2026']||[]).slice(0,MES_CORTE);
  const crVisitas=((v.mensual[_ejeB]||{})['2026']||[]).slice(0,MES_CORTE);
  const egCliU=re.clientes_unicos_2026||1,crCliU=rc.clientes_unicos_2026||1;
  const egCob=egVisitas.map(n=>parseFloat((n/egCliU*100).toFixed(1)));
  const crCob=crVisitas.map(n=>parseFloat((n/crCliU*100).toFixed(1)));
  const ctxVM=document.getElementById('cVisExecMes');
  if(ctxVM){
    if(_chVisMes){_chVisMes.destroy();}
    const cb=document.getElementById('vis-exec-mes-cb');
    ctxVM.width=cb?Math.max(400,cb.clientWidth-32):800;ctxVM.height=260;
    _chVisMes=safeChart(ctxVM.getContext('2d'),{
      type:'bar',
      data:{labels:mesesVis,datasets:[
        {label:'Eglys – Visitas',data:egVisitas,backgroundColor:'rgba(122,31,170,.75)',borderRadius:5,yAxisID:'y',order:2},
        {label:'Cristián – Visitas',data:crVisitas,backgroundColor:'rgba(0,63,127,.75)',borderRadius:5,yAxisID:'y',order:2},
        {label:'Eglys – Cobertura %',data:egCob,type:'line',borderColor:'#9B59B6',backgroundColor:'rgba(155,89,182,.1)',pointBackgroundColor:'#9B59B6',tension:.3,pointRadius:5,borderWidth:2.5,yAxisID:'y1',order:1},
        {label:'Cristián – Cobertura %',data:crCob,type:'line',borderColor:'#5BAEDC',backgroundColor:'rgba(91,174,220,.1)',pointBackgroundColor:'#5BAEDC',tension:.3,pointRadius:5,borderWidth:2.5,yAxisID:'y1',order:1}
      ]},
      options:{responsive:false,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{boxWidth:10,font:{size:10}}},tooltip:{mode:'index',callbacks:{label:ctx=>{if(ctx.dataset.yAxisID==='y1')return' '+ctx.dataset.label+': '+ctx.parsed.y+'%';return' '+ctx.dataset.label+': '+ctx.parsed.y+' visitas';}}}},scales:{x:{grid:{display:false}},y:{type:'linear',position:'left',beginAtZero:true,title:{display:true,text:'N° Visitas',font:{size:9},color:'#6B7BA8'},grid:{color:'#E2E6F0'},ticks:{stepSize:5}},y1:{type:'linear',position:'right',beginAtZero:true,max:100,title:{display:true,text:'Cobertura %',font:{size:9},color:'#6B7BA8'},grid:{drawOnChartArea:false},ticks:{callback:v=>v+'%'}}}}
    });
  }

  const _EJEC_PALETTE=['#7A1FAA','#003F7F','#28D2C3','#FFC000'];
  const tEg=v.tipo[_ejeA]||{},tCr=v.tipo[_ejeB]||{};
  const tipos=[...new Set([...Object.keys(tEg),...Object.keys(tCr)])];
  const ctxT=document.getElementById('cVisTipo');
  if(ctxT){
    if(_chVisTipo){_chVisTipo.destroy();}
    _chVisTipo=safeChart(ctxT.getContext('2d'),{
      type:'bar',
      data:{labels:tipos,datasets:[
        {label:_ejeA.split(' ')[0],data:tipos.map(t=>tEg[t]||0),backgroundColor:_EJEC_PALETTE[0],borderRadius:5},
        {label:_ejeB.split(' ')[0],data:tipos.map(t=>tCr[t]||0),backgroundColor:_EJEC_PALETTE[1],borderRadius:5}
      ]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{boxWidth:10,font:{size:10}}}},scales:{x:{grid:{display:false}},y:{beginAtZero:true,grid:{color:'#E2E6F0'}}}}
    });
  }

  const ctxA=document.getElementById('cVisAnual');
  if(ctxA){
    if(_chVisAnual){_chVisAnual.destroy();}
    _chVisAnual=safeChart(ctxA.getContext('2d'),{
      type:'bar',
      data:{labels:_ejes.map(e=>e.split(' ')[0]),datasets:[
        {label:(ANO_ACTUAL-1)+' (Ene-'+MES_CORTE_NOMBRE+')',data:_ejes.map(e=>(v.resumen[e]||{}).tot_2025_ytd_mismo||0),backgroundColor:'#B8C1D8',borderRadius:5},
        {label:ANO_ACTUAL+' (Ene-'+MES_CORTE_NOMBRE+')',data:_ejes.map(e=>(v.resumen[e]||{}).tot_2026_ytd||0),backgroundColor:'#FFC000',borderRadius:5}
      ]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{boxWidth:10,font:{size:10}}}},scales:{x:{grid:{display:false}},y:{beginAtZero:true,grid:{color:'#E2E6F0'}}}}
    });
  }

  function topChart(canvasId,persona,color){
    const ctx=document.getElementById(canvasId);if(!ctx)return null;
    const top=(v.top[persona]||[]).slice(0,12);
    return safeChart(ctx.getContext('2d'),{
      type:'bar',
      data:{labels:top.map(t=>t.cliente.length>32?t.cliente.slice(0,30)+'…':t.cliente),datasets:[{label:'Visitas',data:top.map(t=>t.n),backgroundColor:color,borderRadius:4}]},
      options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{beginAtZero:true,grid:{color:'#E2E6F0'}},y:{grid:{display:false},ticks:{font:{size:9}}}}}
    });
  }
  if(_chVisTopEg){_chVisTopEg.destroy();}
  _chVisTopEg=topChart('cVisTopEg',_ejeA,_EJEC_PALETTE[0]);
  if(_chVisTopCr){_chVisTopCr.destroy();}
  _chVisTopCr=topChart('cVisTopCr',_ejeB,_EJEC_PALETTE[1]);

  renderVisClienteChart('');
  renderVisTabla();
  vxInit();

  document.querySelectorAll('#vis-filt-eje .btn').forEach(b=>{
    b.addEventListener('click',()=>{document.querySelectorAll('#vis-filt-eje .btn').forEach(x=>x.classList.remove('on'));b.classList.add('on');visFiltEje=b.dataset.vfe;renderVisTabla();});
  });
}

function renderVisCliMensual(ejeKey,clienteLabel){
  const v=APP_DATA.visitas;
  const meses=MESES_ABR.slice(0,MES_CORTE);
  let datasets=[];
  if(!ejeKey||ejeKey==='ambos'){
    datasets=[{label:'Eglys',data:v.mensual['Eglys Ramirez']['2026'].slice(0,MES_CORTE),backgroundColor:'#9B59B6',borderRadius:4},{label:'Cristián',data:v.mensual['Cristian Perez']['2026'].slice(0,MES_CORTE),backgroundColor:'#003F7F',borderRadius:4}];
  } else {
    const col=ejeKey==='Eglys Ramirez'?'#9B59B6':'#003F7F';
    const lbl=ejeKey==='Eglys Ramirez'?'Eglys':'Cristián';
    datasets=[{label:lbl,data:v.mensual[ejeKey]['2026'].slice(0,MES_CORTE),backgroundColor:col,borderRadius:4}];
  }
  const titleEl=document.getElementById('vis-cli-mes-title');
  if(titleEl){if(clienteLabel)titleEl.textContent='Ejecutivo de "'+clienteLabel.slice(0,28)+'"';else titleEl.textContent=ejeKey&&ejeKey!=='ambos'?(ejeKey==='Eglys Ramirez'?'Solo Eglys Ramírez':'Solo Cristián Pérez'):'Ambos ejecutivos';}
  const ctx=document.getElementById('cVisCliMensual');
  if(!ctx)return;
  if(_chVisCliMensual)_chVisCliMensual.destroy();
  ctx.width=ctx.parentElement?ctx.parentElement.clientWidth-32:700;ctx.height=150;
  _chVisCliMensual=safeChart(ctx.getContext('2d'),{
    type:'bar',data:{labels:meses,datasets},
    options:{responsive:false,maintainAspectRatio:false,plugins:{legend:{display:datasets.length>1,position:'top',labels:{boxWidth:9,font:{size:9},padding:6}},tooltip:{callbacks:{label:c=>' '+c.parsed.y+' visitas'}}},scales:{x:{grid:{display:false},ticks:{font:{size:10}}},y:{beginAtZero:true,grid:{color:'#E2E6F0'},ticks:{stepSize:5,font:{size:9}}}}}
  });
}

function renderVisClienteChart(busqueda){
  const v=APP_DATA.visitas;
  busqueda=(busqueda||'').toLowerCase().trim();
  const mapa={};
  ['Eglys Ramirez','Cristian Perez'].forEach(eje=>{
    if(visCliEje!=='ambos'&&visCliEje!==eje)return;
    (v.top[eje]||[]).forEach(t=>{
      const k=t.cliente;
      if(!mapa[k])mapa[k]={cliente:k,n:0,ejes:[]};
      mapa[k].n+=t.n;
      if(!mapa[k].ejes.includes(eje))mapa[k].ejes.push(eje);
    });
  });
  let arr=Object.values(mapa).filter(x=>!busqueda||x.cliente.toLowerCase().includes(busqueda));
  arr.sort((a,b)=>b.n-a.n);
  const top=arr.slice(0,10);
  const totV=top.reduce((s,x)=>s+x.n,0);
  const kTot=document.getElementById('vis-cli-tot');if(kTot)kTot.textContent=totV;
  const kCount=document.getElementById('vis-cli-count');if(kCount)kCount.textContent=top.length;
  const ejeTxt=document.getElementById('vis-cli-eje-txt');if(ejeTxt)ejeTxt.textContent=visCliEje==='ambos'?'Ambos':visCliEje==='Eglys Ramirez'?'Eglys Ramírez':'Cristián Pérez';
  ['vis-cli-btn-ambos','vis-cli-btn-eg','vis-cli-btn-cr'].forEach(id=>{const b=document.getElementById(id);if(b)b.classList.remove('on');});
  const actBtn=visCliEje==='ambos'?'vis-cli-btn-ambos':visCliEje==='Eglys Ramirez'?'vis-cli-btn-eg':'vis-cli-btn-cr';
  const ab=document.getElementById(actBtn);if(ab)ab.classList.add('on');
  const nota=document.getElementById('vis-cli-nota');if(nota)nota.textContent=(busqueda?'Filtro: "'+busqueda+'" · ':'')+top.length+' cliente(s) mostrado(s) · Total '+totV+' visitas · Fuente: histórico 2025-2026';
  const colors=top.map(x=>{if(x.ejes.length===2)return'#8B5CF6';if(x.ejes[0]==='Eglys Ramirez')return'#7A1FAA';return'#003F7F';});
  const ctx=document.getElementById('cVisCliBar');if(!ctx)return;
  if(_chVisCliBar)_chVisCliBar.destroy();
  _chVisCliBar=safeChart(ctx.getContext('2d'),{
    type:'bar',
    data:{labels:top.map(x=>x.cliente.length>40?x.cliente.slice(0,38)+'…':x.cliente),datasets:[{label:'Visitas totales',data:top.map(x=>x.n),backgroundColor:colors,borderRadius:5}]},
    options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>' '+c.parsed.x+' visitas'}}},scales:{x:{beginAtZero:true,grid:{color:'#E2E6F0'},ticks:{stepSize:1}},y:{grid:{display:false},ticks:{font:{size:10}}}}}
  });
  let ejeParaMensual=visCliEje==='ambos'?null:visCliEje,cliLabel=null;
  if(busqueda&&top.length>0){
    const primerCliente=top[0].cliente;
    for(const eje of['Eglys Ramirez','Cristian Perez']){if((APP_DATA.visitas.top[eje]||[]).some(t=>t.cliente===primerCliente)){ejeParaMensual=eje;break;}}
    cliLabel=primerCliente;
  }
  renderVisCliMensual(ejeParaMensual,cliLabel);
}

function renderVisTabla(){
  const v=APP_DATA.visitas;
  const tb=document.getElementById('tb-vis');if(!tb)return;
  let combinado=[];
  if(visFiltEje==='ambos'||visFiltEje==='Eglys Ramirez')v.top['Eglys Ramirez'].forEach(t=>combinado.push({...t,eje:'Eglys Ramírez'}));
  if(visFiltEje==='ambos'||visFiltEje==='Cristian Perez')v.top['Cristian Perez'].forEach(t=>combinado.push({...t,eje:'Cristián Pérez'}));
  combinado.sort((a,b)=>b.n-a.n);
  tb.innerHTML=combinado.map((t,i)=>`<tr>
    <td style="font-family:'Roboto Mono',monospace;color:var(--mut);font-size:.62rem">${i+1}</td>
    <td><strong>${t.cliente}</strong></td>
    <td><span class="pill ${t.eje==='Eglys Ramírez'?'pmo':'pb'}" style="${t.eje==='Eglys Ramírez'?'background:#E2D1F3;color:#7A1FAA':''}">${t.eje}</span></td>
    <td style="text-align:center;font-family:'Roboto Mono',monospace;font-weight:700;font-size:.85rem">${t.n}</td>
  </tr>`).join('');
}

function renderVisBuscaCliente(busqueda){
  busqueda=(busqueda||'').toLowerCase().trim();
  const canvas=document.getElementById('cVisBuscaCliente');
  const empty=document.getElementById('vis-bc-empty');
  if(!canvas)return;
  if(!busqueda){
    canvas.style.display='none';
    if(empty){empty.style.display='block';empty.innerHTML='Ingresa el nombre de un cliente para ver<br>las visitas realizadas mes a mes en 2025–2026';}
    if(_chVisBusca){_chVisBusca.destroy();_chVisBusca=null;}
    return;
  }
  const v=APP_DATA.visitas;
  const cli_mes=v.cli_mensual||{};
  const EJEC=[['Eglys Ramirez','eg','#7A1FAA','Eglys Ramírez'],['Cristian Perez','cr','#003F7F','Cristián Pérez']];

  // Buscar clientes que coincidan (usando cli_mensual para tener todos, no solo top 10)
  const clientesEncontrados=new Set();
  EJEC.forEach(([eje])=>{
    Object.keys(cli_mes[eje]||{}).forEach(cli=>{
      if(cli.toLowerCase().includes(busqueda)) clientesEncontrados.add(cli);
    });
    // también buscar en top si cli_mensual no existe
    (v.top[eje]||[]).forEach(t=>{if(t.cliente.toLowerCase().includes(busqueda))clientesEncontrados.add(t.cliente);});
  });
  const arr=[...clientesEncontrados].sort();

  if(arr.length===0){
    canvas.style.display='none';
    if(empty){empty.style.display='block';empty.innerHTML='Sin resultados para "<strong>'+busqueda+'</strong>"';}
    if(_chVisBusca){_chVisBusca.destroy();_chVisBusca=null;}
    return;
  }

  canvas.style.display='block';
  if(empty)empty.style.display='none';

  // Si hay exactamente 1 cliente (búsqueda específica): gráfico mensual
  if(arr.length===1){
    const cli=arr[0];
    const ANOS=[String(ANO_ACTUAL-1),String(ANO_ACTUAL)];
    const MESES_LABELS=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

    // Determinar rango de meses con alguna visita (cualquier ejecutivo)
    let primerMes=null,ultimoMes=null;
    EJEC.forEach(([eje])=>{
      ANOS.forEach(ano=>{
        const datos=(cli_mes[eje]&&cli_mes[eje][cli]&&cli_mes[eje][cli][ano])||[];
        datos.forEach((n,m)=>{
          if(n>0){
            const idx=parseInt(ano)*12+m;
            if(primerMes===null||idx<primerMes)primerMes=idx;
            if(ultimoMes===null||idx>ultimoMes)ultimoMes=idx;
          }
        });
      });
    });

    if(primerMes===null){
      // Sin datos mensuales → mostrar total
      primerMes=(ANO_ACTUAL-1)*12;ultimoMes=ANO_ACTUAL*12+11;
    }

    // Construir labels y datasets
    const labels=[];
    const dataEg=[],dataCr=[];
    for(let idx=primerMes;idx<=ultimoMes;idx++){
      const ano=Math.floor(idx/12),mes=idx%12;
      labels.push(MESES_LABELS[mes]+" '"+(String(ano).slice(2)));
      const mesEg=(cli_mes['Eglys Ramirez']&&cli_mes['Eglys Ramirez'][cli]&&cli_mes['Eglys Ramirez'][cli][String(ano)])||[];
      const mesCr=(cli_mes['Cristian Perez']&&cli_mes['Cristian Perez'][cli]&&cli_mes['Cristian Perez'][cli][String(ano)])||[];
      dataEg.push(mesEg[mes]||0);
      dataCr.push(mesCr[mes]||0);
    }
    const totalVisitas=dataEg.reduce((s,v)=>s+v,0)+dataCr.reduce((s,v)=>s+v,0);
    const nota=document.getElementById('vis-bc-nota');
    if(nota)nota.textContent=cli+' · '+totalVisitas+' visitas totales · '+labels.length+' meses con registro';
    canvas.height=260;
    canvas.width=canvas.parentElement?canvas.parentElement.clientWidth||700:700;
    if(_chVisBusca)_chVisBusca.destroy();
    _chVisBusca=safeChart(canvas.getContext('2d'),{
      type:'bar',
      data:{labels,datasets:[
        {label:'Eglys Ramírez',data:dataEg,backgroundColor:'#7A1FAA',borderRadius:4,stack:'s'},
        {label:'Cristián Pérez',data:dataCr,backgroundColor:'#003F7F',borderRadius:4,stack:'s'}
      ]},
      options:{responsive:false,maintainAspectRatio:false,
        plugins:{legend:{position:'top',labels:{boxWidth:9,font:{size:10},padding:6}},
          tooltip:{callbacks:{label:c=>' '+c.dataset.label+': '+c.parsed.y+' visitas',
            footer:items=>' Total mes: '+items.reduce((s,i)=>s+i.parsed.y,0)}}},
        scales:{x:{stacked:true,grid:{display:false},ticks:{font:{size:9}}},
          y:{stacked:true,beginAtZero:true,grid:{color:'#E2E6F0'},ticks:{stepSize:1,font:{size:9}}}}}
    });
  } else {
    // Múltiples clientes: mostrar totales por cliente (barra horizontal)
    const mapa={};
    EJEC.forEach(([eje,k])=>{
      arr.slice(0,12).forEach(cli=>{
        const datos=cli_mes[eje]&&cli_mes[eje][cli];
        if(!mapa[cli])mapa[cli]={eg:0,cr:0};
        if(datos){Object.values(datos).forEach(mArr=>mArr.forEach((n,m)=>{mapa[cli][k]+=n;}));}
        else{(v.top[eje]||[]).filter(t=>t.cliente===cli).forEach(t=>mapa[cli][k]+=t.n);}
      });
    });
    const arrT=arr.slice(0,12).map(cli=>({cliente:cli,...mapa[cli],total:(mapa[cli]||{eg:0,cr:0}).eg+(mapa[cli]||{eg:0,cr:0}).cr})).sort((a,b)=>b.total-a.total);
    const nota=document.getElementById('vis-bc-nota');
    if(nota)nota.textContent=arrT.length+' cliente(s) · Total '+arrT.reduce((s,x)=>s+x.total,0)+' visitas · Afina la búsqueda para ver detalle mensual';
    canvas.height=Math.max(200,arrT.length*38+60);
    canvas.width=canvas.parentElement?canvas.parentElement.clientWidth||700:700;
    if(_chVisBusca)_chVisBusca.destroy();
    _chVisBusca=safeChart(canvas.getContext('2d'),{
      type:'bar',
      data:{labels:arrT.map(x=>x.cliente.length>40?x.cliente.slice(0,38)+'…':x.cliente),
        datasets:[{label:'Eglys Ramírez',data:arrT.map(x=>x.eg),backgroundColor:'#7A1FAA',borderRadius:4},
                  {label:'Cristián Pérez',data:arrT.map(x=>x.cr),backgroundColor:'#003F7F',borderRadius:4}]},
      options:{indexAxis:'y',responsive:false,maintainAspectRatio:false,
        plugins:{legend:{position:'top',labels:{boxWidth:9,font:{size:10},padding:6}},
          tooltip:{callbacks:{label:c=>' '+c.dataset.label+': '+c.parsed.x+' visitas'}}},
        scales:{x:{beginAtZero:true,grid:{color:'#E2E6F0'},ticks:{stepSize:1,font:{size:9}}},
          y:{grid:{display:false},ticks:{font:{size:9}}}}}
    });
  }
}

// ═══════════════════════════════════════════════════════════════
// COBERTURA COMERCIAL — filtros, mapa, regiones y evolución
//
// Todo lo de esta sección sale de APP_DATA.visitas.det, una fila por
// (ejecutivo, cliente, tipo de actividad, año, mes). Tenerlo al detalle es lo
// que permite que los filtros se crucen entre sí: con los totales ya agregados
// sólo se podía filtrar por una dimensión a la vez.
//
// La hoja VISITAS no dice dónde queda el cliente ni cuánto factura. La región
// y las coordenadas se cruzan con «Mapa Clientes Actuales», con BASE INSTALADA
// y con la ubicación que ya resolvió el Plan RM; la facturación, con el panel
// de facturación. El calce de nombres es el mismo del resto del panel: exacto
// y, si no hay, una única coincidencia parcial —con dos candidatos no se
// asigna ninguno, para no atribuirle las visitas al hospital equivocado.
// ═══════════════════════════════════════════════════════════════
const VX = {
  COL: { 'Eglys Ramirez': '#7A1FAA', 'Cristian Perez': '#003F7F', ambos: '#28D2C3' },
  NOM: { 'Eglys Ramirez': 'Eglys Ramírez', 'Cristian Perez': 'Cristián Pérez' },
  f: { eje: 'todos', tipo: 'todos', per: String(typeof ANO_ACTUAL !== 'undefined' ? ANO_ACTUAL : 2026), reg: 'todas', q: '' },
  sel: null,          // cliente seleccionado en el mapa o la tabla
  sort: 'v',          // columna de orden de la tabla de clientes
  asc: false,
  base: null,         // índice cliente → región, coordenadas, facturación
  sinVisita: [],      // clientes del panel de facturación sin ninguna visita
  facPanel: 0, contrPanel: 0,
  map: null, lyr: null, marks: {},
  chReg: null, chEvo: null, chCli: null, chDisp: null,
};

const vxNorm = s => s ? String(s).trim().toUpperCase().replace(/\s+/g, ' ')
                        .normalize('NFD').replace(/[\u0300-\u036f]/g, '') : '';
const vxEsc  = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
                     .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const vxMM   = v => 'MM$' + ((v || 0) / 1e6).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const vxN1   = v => (v || 0).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const vxN0   = v => Math.round(v || 0).toLocaleString('es-CL');

// Las fuentes escriben algunas regiones distinto —«Magallanes» y «Magallanes y
// la Antártica Chilena» son la misma—: sin unificarlas salen dos filas.
const VX_REG = [['ARICA', 'Arica y Parinacota'], ['TARAPACA', 'Tarapacá'], ['ANTOFAGASTA', 'Antofagasta'],
  ['ATACAMA', 'Atacama'], ['COQUIMBO', 'Coquimbo'], ['VALPARAISO', 'Valparaíso'], ['METROPOLITANA', 'Metropolitana'],
  ['HIGGINS', "O'Higgins"], ['MAULE', 'Maule'], ['NUBLE', 'Ñuble'], ['BIO', 'Bío Bío'], ['ARAUCANIA', 'Araucanía'],
  ['LOS RIOS', 'Los Ríos'], ['LOS LAGOS', 'Los Lagos'], ['AYSEN', 'Aysén'], ['MAGALLANES', 'Magallanes']];
function vxRegNom(r) {
  const k = vxNorm(r);
  if (!k) return 'Sin región';
  const h = VX_REG.find(x => k.indexOf(x[0]) >= 0);
  return h ? h[1] : r;
}
// Orden geográfico, de norte a sur: una tabla de regiones ordenada así se lee
// como el mapa. «Sin región» va al final porque no es un lugar.
function vxRegOrden(r) {
  const i = VX_REG.findIndex(x => x[1] === r);
  return i < 0 ? 99 : i;
}

// ── CRUCE DE NOMBRES ─────────────────────────────────────────
// Las cuatro fuentes escriben al mismo cliente de formas distintas: «Hospital
// Base Osorno» y «Hospital Base de Osorno», «Municipalidad de Independencia» e
// «I.Municipalidad de Independencia». El cruce compara las palabras del nombre
// y no el texto: se sacan tildes, puntuación, conectores y la razón social
// (SpA, Ltda, S.A.), y se comparan los conjuntos de palabras que quedan.
//
// El tipo de institución NO se saca: «Municipalidad de Puerto Montt» y
// «Hospital de Puerto Montt» son clientes distintos, y una regla que sólo
// mirara la ciudad los fundiría. Por lo mismo no se aceptan coincidencias
// parciales sueltas —«Hospital San José» calza con cuatro hospitales— y un
// nombre que calce con dos candidatos no se asigna a ninguno.
const VX_RAZON = new Set(['SPA', 'LTDA', 'LIMITADA', 'EIRL', 'CIA', 'COMPANIA', 'SA', 'SAC',
  'DR', 'DRA', 'DOCTOR', 'DOCTORA', 'ILUSTRE', 'ILUSTRA']);
const VX_CONECT = new Set(['DE', 'DEL', 'LA', 'LAS', 'LOS', 'EL', 'Y', 'E', 'AL', 'EN']);

function vxClave(nombre) {
  const t = vxNorm(nombre).replace(/[^A-Z0-9Ñ ]+/g, ' ').split(/\s+/)
    .filter(w => w.length > 1 && !VX_CONECT.has(w) && !VX_RAZON.has(w));
  return t.length ? Array.from(new Set(t)).sort().join(' ') : vxNorm(nombre);
}

// Equivalencias revisadas a mano, para lo que ninguna regla puede saber: la
// misma institución escrita con otro nombre en otra hoja (24-09-2026).
const VX_ALIAS = {
  'SERVICIO DE SALUD ORIENTE HOSPITAL DEL SALVADOR': 'HOSPITAL DEL SALVADOR',
  'CLINICA INDISA': 'INSTITUTO DE DIAGNOSTICO S.A. / CLINICA INDISA',
  'CENTRO OFTAMOLOGICO LASER CEOLA ANTOFAGASTA S.A.': 'CENTRO OFTALMOLOGICO LASER CEOLA ANTOFAGASTA',
  'HOSPITAL REGIONAL DE COPIAPO': 'HOSPITAL DE COPIAPO',
  'S. SALUD METROPOLITANO SUR ORIENTE': 'SERVICIO DE SALUD METROPOLITANO SUR ORIENTE',
  'CENTRAL ODONTOLOGICA FACH': 'CENTRAL ODONTOLOGICA DE LA FUERZA AEREA',
};
function vxAlias(nombre) {
  const k = vxNorm(nombre);
  return VX_ALIAS[k] ? vxClave(VX_ALIAS[k]) : vxClave(nombre);
}

// Ciudades que aparecen en el nombre del cliente y dicen en qué región está.
// Es el último recurso, cuando el cliente no está en ninguna otra fuente.
const VX_CIUDAD = [
  ['ARICA', 'Arica y Parinacota'], ['IQUIQUE', 'Tarapacá'], ['ALTO HOSPICIO', 'Tarapacá'],
  ['ANTOFAGASTA', 'Antofagasta'], ['CALAMA', 'Antofagasta'], ['TOCOPILLA', 'Antofagasta'],
  ['COPIAPO', 'Atacama'], ['VALLENAR', 'Atacama'], ['CHANARAL', 'Atacama'],
  ['SERENA', 'Coquimbo'], ['COQUIMBO', 'Coquimbo'], ['OVALLE', 'Coquimbo'], ['ILLAPEL', 'Coquimbo'],
  ['VALPARAISO', 'Valparaíso'], ['VINA DEL MAR', 'Valparaíso'], ['QUILLOTA', 'Valparaíso'],
  ['SAN ANTONIO', 'Valparaíso'], ['QUILPUE', 'Valparaíso'], ['LOS ANDES', 'Valparaíso'],
  ['RANCAGUA', "O'Higgins"], ['SAN FERNANDO', "O'Higgins"], ['SANTA CRUZ', "O'Higgins"],
  ['TALCA', 'Maule'], ['CURICO', 'Maule'], ['LINARES', 'Maule'], ['PARRAL', 'Maule'], ['CAUQUENES', 'Maule'],
  ['CHILLAN', 'Ñuble'], ['CONCEPCION', 'Bío Bío'], ['TALCAHUANO', 'Bío Bío'], ['LOS ANGELES', 'Bío Bío'],
  ['CORONEL', 'Bío Bío'], ['LOTA', 'Bío Bío'], ['CANETE', 'Bío Bío'],
  ['TEMUCO', 'Araucanía'], ['VILLARRICA', 'Araucanía'], ['ANGOL', 'Araucanía'], ['LONCOCHE', 'Araucanía'],
  ['VALDIVIA', 'Los Ríos'], ['OSORNO', 'Los Lagos'], ['PUERTO MONTT', 'Los Lagos'],
  ['CASTRO', 'Los Lagos'], ['ANCUD', 'Los Lagos'], ['QUELLON', 'Los Lagos'], ['CHILOE', 'Los Lagos'],
  ['COYHAIQUE', 'Aysén'], ['AYSEN', 'Aysén'], ['PUNTA ARENAS', 'Magallanes'], ['MAGALLANES', 'Magallanes'],
  // Nombres propios que ubican igual de bien que una ciudad.
  ['ARAUCANIA', 'Araucanía'], ['MAKEWE', 'Araucanía'], ['METROPOLITANO', 'Metropolitana'],
  ['METROPOLITANA', 'Metropolitana'], ['ZONA NAVAL', 'Valparaíso'], ['LAUTARO NAVARRO', 'Magallanes'],
];
function vxRegionPorNombre(nombre) {
  const k = ' ' + vxNorm(nombre) + ' ';
  const h = VX_CIUDAD.find(x => k.indexOf(' ' + x[0] + ' ') >= 0 || k.indexOf(' ' + x[0] + '-') >= 0);
  return h ? h[1] : null;
}

// Índice de una fuente por nombre exacto y por clave de palabras. Una clave
// que apunta a dos registros distintos queda marcada como ambigua y no se usa.
function vxIndice(lista, nombreDe) {
  const exacto = {}, porClave = {};
  (lista || []).forEach(o => {
    const n0 = nombreDe(o);
    if (!n0) return;
    const k = vxNorm(n0);
    if (exacto[k] === undefined) exacto[k] = o;
    (porClave[vxClave(n0)] || (porClave[vxClave(n0)] = [])).push(o);
  });
  const clave = {};
  Object.keys(porClave).forEach(c => { if (porClave[c].length === 1) clave[c] = porClave[c][0]; });
  return { exacto: exacto, clave: clave };
}
function vxBuscar(idx, nombre) {
  if (!idx) return null;
  const k = vxNorm(nombre);
  if (idx.exacto && idx.exacto[k]) return idx.exacto[k];
  const c = vxAlias(nombre);
  if (idx.clave && idx.clave[c]) return idx.clave[c];
  return null;
}

// ── Índice de clientes: región, ubicación, facturación, contrato ──
// Deja además el rastro del cruce (c.src) para poder auditarlo desde la hoja:
// de dónde salió la región y con qué cuentas de facturación quedó asociado.
function vxBase() {
  if (VX.base) return VX.base;
  const det = (APP_DATA.visitas || {}).det || { clientes: [] };
  const idxMapa = vxIndice(window.MAPA_DATA || [], m => m.n);
  const idxBI   = vxIndice(((APP_DATA.base_instalada || {}).clientes) || [], c => c.nombre);
  const idxPlan = vxIndice((((APP_DATA.plan_rm || {}).clientes) || [])
    .filter(u => u.lat != null && u.prec !== 'Aproximada (centro de la región)'), u => u.n);

  VX.base = det.clientes.map(nombre => {
    const m = vxBuscar(idxMapa, nombre), b = vxBuscar(idxBI, nombre), pl = vxBuscar(idxPlan, nombre);
    let region = 'Sin región', src = '';
    if (m && m.region && m.region !== 'Sin región') { region = m.region; src = 'Mapa Clientes'; }
    else if (b && b.region && b.region !== 'Sin región') { region = b.region; src = 'Base Instalada'; }
    else if (pl && pl.r) { region = pl.r; src = 'Plan RM'; }
    else {
      const rn = vxRegionPorNombre(nombre);
      if (rn) { region = rn; src = 'ciudad en el nombre'; }
    }
    return { n: nombre, region: vxRegNom(region), regSrc: src,
      lat: (m && m.lat != null) ? m.lat : (pl ? pl.lat : null),
      lon: (m && m.lon != null) ? m.lon : (pl ? pl.lon : null),
      geoSrc: (m && m.lat != null) ? 'Mapa Clientes' : (pl ? 'Plan RM' : ''),
      comuna: (m && m.comuna) || (pl && pl.com) || '',
      fac: 0, contr: 0, noContr: 0, cuentas: [],
      cc: !!(m && m.cc), bi: b ? (b.total || 0) : 0, sat: m ? m.sat : null };
  });

  // ── Reparto de la facturación ──
  // El cruce se hace desde el panel de facturación hacia los clientes visitados
  // y no al revés: así cada peso cae en un solo lado —visitado o no visitado— y
  // las dos partes suman exactamente el total del año.
  const idxVis = vxIndice(VX.base, c => c.n);
  VX.sinVisita = [];
  VX.facPanel = 0; VX.contrPanel = 0; VX.facFuera = 0;
  const panel = (APP_DATA.panel_fact && APP_DATA.panel_fact.length) ? APP_DATA.panel_fact : (APP_DATA.panel || []);
  panel.forEach(p => {
    const fac = (p.real_ytd_fac !== undefined) ? (p.real_ytd_fac || 0) : (p.real_ytd || 0);
    const contr = Math.min(p.presup_contr_ytd || 0, fac);
    VX.facPanel += fac; VX.contrPanel += contr;
    const c = vxBuscar(idxVis, p.cliente);
    if (c) {
      c.fac += fac; c.contr += contr; c.noContr = c.fac - c.contr;
      c.cc = c.cc || !!p.tiene_contrato;
      c.cuentas.push(p.cliente);
    } else {
      // Sin visita. El total incluye los saldos negativos —notas de crédito de
      // clientes que no se visitaron— para que el cuadre cierre; la tabla lista
      // sólo a los que facturan.
      VX.facFuera += fac;
      if (fac > 0) {
        const m = vxBuscar(idxMapa, p.cliente), b = vxBuscar(idxBI, p.cliente);
        let reg = (m && m.region) || (b && b.region) || vxRegionPorNombre(p.cliente) || 'Sin región';
        VX.sinVisita.push({ n: p.cliente, fac: fac, contr: contr, cc: !!p.tiene_contrato,
          region: vxRegNom(reg), bi: b ? (b.total || 0) : (m ? (m.bi || 0) : 0) });
      }
    }
  });
  VX.sinVisita.sort((a, b) => b.fac - a.fac);
  return VX.base;
}

// ── Agregación con los filtros activos ──
// per: '2026' y '2025' son Ene–mes de corte del año respectivo; 'todo' suma
// todos los meses cargados de los dos años.
function vxAgg() {
  const det = (APP_DATA.visitas || {}).det;
  const base = vxBase();
  if (!det || !det.filas) return { cli: [], meses: {}, regs: [], tot: 0, tot25: 0, tipos: {}, ejes: {} };
  const q = vxNorm(VX.f.q);
  const porCli = {};
  const mesAct = new Array(12).fill(0), mesAnt = new Array(12).fill(0);
  const tipos = {}, ejes = {};
  let tot = 0, tot25 = 0;

  det.filas.forEach(f => {
    const eje = det.ejecutivos[f[0]], tipo = det.tipos[f[2]], ano = f[3], mes = f[4], n = f[5];
    const c = base[f[1]];
    if (!c) return;
    if (VX.f.eje !== 'todos' && eje !== VX.f.eje) return;
    if (VX.f.tipo !== 'todos' && tipo !== VX.f.tipo) return;
    if (VX.f.reg !== 'todas' && c.region !== VX.f.reg) return;
    if (q && vxNorm(c.n).indexOf(q) < 0) return;

    const esAct = ano === ANO_ACTUAL && mes <= MES_CORTE;
    const esAnt = ano === ANO_ACTUAL - 1 && mes <= MES_CORTE;
    const cuenta = VX.f.per === 'todo' ? true : (VX.f.per === String(ANO_ACTUAL) ? esAct : esAnt);
    if (esAct) mesAct[mes - 1] += n;
    if (esAnt) mesAnt[mes - 1] += n;
    if (esAct) tot += n;
    if (esAnt) tot25 += n;
    if (!cuenta) return;

    const d = porCli[c.n] || (porCli[c.n] = { c: c, v: 0, eje: {}, tipo: {}, ult: null, meses: new Array(12).fill(0) });
    d.v += n;
    d.eje[eje] = (d.eje[eje] || 0) + n;
    d.tipo[tipo] = (d.tipo[tipo] || 0) + n;
    if (ano === ANO_ACTUAL) d.meses[mes - 1] += n;
    const idx = ano * 12 + mes;
    if (d.ult == null || idx > d.ult) d.ult = idx;
    tipos[tipo] = (tipos[tipo] || 0) + n;
    ejes[eje] = (ejes[eje] || 0) + n;
  });

  const cli = Object.values(porCli).map(d => {
    const es = Object.keys(d.eje).filter(e => d.eje[e] > 0);
    d.dueno = es.length > 1 ? 'ambos' : (es[0] || 'ambos');
    return d;
  });

  const regMap = {};
  cli.forEach(d => {
    const r = regMap[d.c.region] || (regMap[d.c.region] = { region: d.c.region, v: 0, cli: 0, fac: 0, eje: {}, conContrato: 0 });
    r.v += d.v; r.cli++; r.fac += d.c.fac;
    if (d.c.cc) r.conContrato++;
    Object.keys(d.eje).forEach(e => { r.eje[e] = (r.eje[e] || 0) + d.eje[e]; });
  });
  const regs = Object.values(regMap).sort((a, b) => b.v - a.v);
  return { cli: cli, mesAct: mesAct, mesAnt: mesAnt, regs: regs, tot: tot, tot25: tot25, tipos: tipos, ejes: ejes };
}

// ── Filtros ──
function vxChip(cont, opts, activo, fn) {
  const box = document.getElementById(cont);
  if (!box) return;
  box.innerHTML = opts.map(o =>
    '<button class="btn' + (o.k === activo ? ' on' : '') + '" onclick="' + fn + '(' +
    JSON.stringify(o.k).replace(/"/g, '&quot;') + ')" style="font-size:.57rem;padding:.16rem .5rem' +
    (o.col ? ';border-left:2px solid ' + o.col : '') + '">' + vxEsc(o.t) + '</button>').join('');
}
function vxPintaFiltros() {
  const det = (APP_DATA.visitas || {}).det || { ejecutivos: [], tipos: [] };
  vxChip('vx-f-eje', [{ k: 'todos', t: 'Ambos' }].concat(det.ejecutivos.map(e =>
    ({ k: e, t: VX.NOM[e] || e, col: VX.COL[e] }))), VX.f.eje, 'vxSetEje');
  vxChip('vx-f-tipo', [{ k: 'todos', t: 'Todas' }].concat(det.tipos.map(t => ({ k: t, t: t }))), VX.f.tipo, 'vxSetTipo');
  vxChip('vx-f-per', [{ k: String(ANO_ACTUAL), t: ANO_ACTUAL + ' · Ene–' + MES_CORTE_NOMBRE },
    { k: String(ANO_ACTUAL - 1), t: (ANO_ACTUAL - 1) + ' · Ene–' + MES_CORTE_NOMBRE },
    { k: 'todo', t: 'Todo el histórico' }], VX.f.per, 'vxSetPer');
  const sel = document.getElementById('vx-f-reg');
  if (sel) {
    const regs = [...new Set(vxBase().map(c => c.region))].sort((a, b) => vxRegOrden(a) - vxRegOrden(b));
    sel.innerHTML = ['<option value="todas">Todas las regiones</option>']
      .concat(regs.map(r => '<option value="' + vxEsc(r) + '"' + (VX.f.reg === r ? ' selected' : '') + '>' + vxEsc(r) + '</option>')).join('');
  }
  const q = document.getElementById('vx-f-q');
  if (q && q.value !== VX.f.q) q.value = VX.f.q;
}
function vxSetEje(v)  { VX.f.eje = v;  VX.sel = null; vxRender(); }
function vxSetTipo(v) { VX.f.tipo = v; VX.sel = null; vxRender(); }
function vxSetPer(v)  { VX.f.per = v;  VX.sel = null; vxRender(); }
function vxSetReg(v)  { VX.f.reg = v;  VX.sel = null; vxRender(true); }
function vxSetQ(v)    { VX.f.q = v;    VX.sel = null; vxRender(true); }
function vxReset()    { VX.f = { eje: 'todos', tipo: 'todos', per: String(ANO_ACTUAL), reg: 'todas', q: '' }; VX.sel = null; vxRender(true); }
function vxSort(col)  { if (VX.sort === col) VX.asc = !VX.asc; else { VX.sort = col; VX.asc = col === 'n'; } vxTablaCli(vxAgg()); }

// Selección: la comparten el mapa y la tabla.
function vxSel(nombre) {
  VX.sel = (VX.sel === nombre) ? null : nombre;
  const A = vxAgg();
  vxTablaCli(A);
  vxDetalleCli(A);
  if (VX.sel && VX.marks[VX.sel]) {
    const m = VX.marks[VX.sel];
    VX.map.setView(m.getLatLng(), Math.max(VX.map.getZoom(), 9), { animate: true });
    m.openTooltip();
  }
  const fila = document.getElementById('vx-row-' + vxNorm(nombre).replace(/[^A-Z0-9]/g, ''));
  if (fila && fila.scrollIntoView) fila.scrollIntoView({ block: 'nearest' });
}

// ── KPIs ──
function vxKpis(A) {
  const box = document.getElementById('vx-kpi');
  if (!box) return;
  const nCli = A.cli.length;
  const fac = A.cli.reduce((s, d) => s + d.c.fac, 0);
  vxBase();
  const facPanel = VX.facPanel || 0;
  const regs = A.regs.filter(r => r.region !== 'Sin región').length;
  const sinGeo = A.cli.filter(d => d.c.lat == null).length;
  const totPer = A.cli.reduce((s, d) => s + d.v, 0);
  const varPct = (VX.f.per === String(ANO_ACTUAL) && A.tot25) ? (A.tot - A.tot25) / A.tot25 * 100 : null;
  const conContr = A.cli.filter(d => d.c.cc).length;
  const k = (col, val, lbl, sub) =>
    '<div class="kpi" style="--kc:' + col + '"><div class="kpi-lbl">' + lbl + '</div>' +
    '<div class="kpi-val">' + val + '</div><div class="kpi-sub">' + sub + '</div></div>';
  box.innerHTML =
    k('var(--az1)', vxN0(totPer), 'Visitas', VX.f.per === 'todo' ? 'todo el histórico cargado'
      : (varPct == null ? 'Ene–' + MES_CORTE_NOMBRE + ' ' + VX.f.per
        : 'Ene–' + MES_CORTE_NOMBRE + ' · ' + (varPct >= 0 ? '+' : '') + varPct.toFixed(0) + '% vs ' + (ANO_ACTUAL - 1))) +
    k('#7A1FAA', vxN0(nCli), 'Clientes visitados',
      sinGeo ? sinGeo + ' sin ubicación en el mapa' : 'todos ubicados en el mapa') +
    k('var(--teal)', regs, 'Regiones cubiertas',
      A.regs.length ? 'lidera ' + vxEsc(A.regs[0].region) + ' con ' + vxN0(A.regs[0].v) : '—') +
    k('var(--or)', vxN1(nCli ? totPer / nCli : 0), 'Visitas por cliente',
      conContr + ' de ' + nCli + ' con contrato vigente') +
    k('var(--am)', vxMM(fac), 'Facturación visitada',
      facPanel ? (fac / facPanel * 100).toFixed(0) + '% de los ' + vxMM(facPanel) + ' del año' : '—');
  const res = document.getElementById('vx-f-res');
  if (res) {
    const partes = [];
    if (VX.f.eje !== 'todos') partes.push(VX.NOM[VX.f.eje] || VX.f.eje);
    if (VX.f.tipo !== 'todos') partes.push(VX.f.tipo);
    if (VX.f.reg !== 'todas') partes.push(VX.f.reg);
    if (VX.f.q) partes.push('«' + VX.f.q + '»');
    res.innerHTML = '<strong>' + vxN0(totPer) + '</strong> visitas · <strong>' + nCli + '</strong> clientes' +
      (partes.length ? ' · filtros: ' + vxEsc(partes.join(' · ')) : ' · sin filtros');
  }
}

// ── Mapa ──
function vxMapa(A, recentrar) {
  if (!window.L) return;
  const cont = document.getElementById('vxMapa');
  if (!cont) return;
  if (!VX.map) {
    VX.map = L.map('vxMapa', { zoomControl: true, scrollWheelZoom: false }).setView([-35.5, -70.8], 4);
    if (window.mapaTiles) mapaTiles(VX.map);
  }
  if (!VX.lyr) VX.lyr = L.layerGroup().addTo(VX.map);
  VX.lyr.clearLayers();
  VX.marks = {};

  const pts = A.cli.filter(d => d.c.lat != null && d.c.lon != null);
  const maxV = Math.max.apply(null, pts.map(d => d.v).concat([1]));
  pts.forEach(d => {
    const col = VX.COL[d.dueno] || VX.COL.ambos;
    const activo = VX.sel === d.c.n;
    const mk = L.circleMarker([d.c.lat, d.c.lon], {
      radius: Math.max(5, Math.sqrt(d.v / maxV) * 19) + (activo ? 4 : 0),
      fillColor: col, color: activo ? '#111827' : col,
      weight: activo ? 3 : 1.5, opacity: 1, fillOpacity: activo ? .92 : .62,
    });
    const ejeTxt = Object.keys(d.eje).map(e => (VX.NOM[e] || e) + ': ' + d.eje[e]).join(' · ');
    const tipoTxt = Object.keys(d.tipo).map(t => t + ': ' + d.tipo[t]).join(' · ');
    mk.bindTooltip(
      '<div style="font-family:Roboto,sans-serif;min-width:205px">' +
      '<div style="font-weight:900;font-size:.75rem;color:' + col + ';border-bottom:1px solid #ddd;padding-bottom:3px;margin-bottom:4px">' +
      vxEsc(d.c.n) + '</div>' +
      '<div style="font-size:.7rem"><strong>' + d.v + '</strong> visitas</div>' +
      '<div style="font-size:.63rem;color:#555">' + vxEsc(ejeTxt) + '</div>' +
      '<div style="font-size:.63rem;color:#555">' + vxEsc(tipoTxt) + '</div>' +
      '<div style="font-size:.63rem;color:#555">' + vxEsc(d.c.region) + (d.c.comuna ? ' · ' + vxEsc(d.c.comuna) : '') + '</div>' +
      '<div style="font-size:.63rem;color:#555">Facturación ' + ANO_ACTUAL + ': <strong>' + vxMM(d.c.fac) + '</strong>' +
      (d.c.cc ? ' · con contrato' : '') + '</div>' +
      (d.c.bi ? '<div style="font-size:.63rem;color:#555">' + d.c.bi + ' equipos instalados</div>' : '') +
      '<div style="font-size:.58rem;color:#888;margin-top:3px">clic para fijarlo en la tabla</div></div>',
      { sticky: true, direction: 'top', opacity: .97 });
    mk.on('click', () => vxSel(d.c.n));
    mk.addTo(VX.lyr);
    VX.marks[d.c.n] = mk;
  });

  if (recentrar && pts.length) {
    try { VX.map.fitBounds(L.latLngBounds(pts.map(d => [d.c.lat, d.c.lon])).pad(.15)); } catch (e) {}
  }
  const sinGeo = A.cli.length - pts.length;
  const lbl = document.getElementById('vx-map-lbl');
  if (lbl) lbl.textContent = pts.length + ' clientes en el mapa' + (sinGeo ? ' · ' + sinGeo + ' sin ubicación' : '');
  const leg = document.getElementById('vx-map-leg');
  if (leg) {
    const cuenta = k => A.cli.filter(d => d.dueno === k).length;
    const item = (col, txt, n) => '<span style="display:inline-flex;align-items:center;gap:.3rem;font-size:.57rem;margin-right:1rem">' +
      '<span style="width:10px;height:10px;border-radius:50%;background:' + col + ';opacity:.7;border:1.5px solid ' + col + '"></span>' +
      txt + ' <strong>' + n + '</strong></span>';
    leg.innerHTML = item(VX.COL['Eglys Ramirez'], 'Solo Eglys', cuenta('Eglys Ramirez')) +
      item(VX.COL['Cristian Perez'], 'Solo Cristián', cuenta('Cristian Perez')) +
      item(VX.COL.ambos, 'Ambos', cuenta('ambos')) +
      '<span style="font-size:.57rem;color:var(--mut)">· el tamaño es el número de visitas · clic en una burbuja para verla en la tabla</span>';
  }
  setTimeout(() => { if (VX.map) VX.map.invalidateSize(); }, 60);
}
function vxFit() {
  const A = vxAgg();
  const pts = A.cli.filter(d => d.c.lat != null);
  if (VX.map && pts.length) { try { VX.map.fitBounds(L.latLngBounds(pts.map(d => [d.c.lat, d.c.lon])).pad(.15)); } catch (e) {} }
}
window._visMapRefresh = function () {
  if (VX.map) VX.map.invalidateSize();
  if (VP_MAP) { VP_MAP.invalidateSize(); vpProgramadas(); }   // se recentra ya con la hoja visible
};

// ── Tabla de clientes, enlazada con el mapa ──
function vxTablaCli(A) {
  const box = document.getElementById('vx-cli-tabla');
  if (!box) return;
  const SEP = 'border-right:1px solid var(--brd)';
  const th = (t, col, al) => '<th onclick="vxSort(' + JSON.stringify(col).replace(/"/g, '&quot;') + ')" ' +
    'style="position:sticky;top:0;z-index:2;background:var(--az1);color:#fff;padding:.3rem .45rem;cursor:pointer;' +
    'font-size:.54rem;text-align:' + al + ';white-space:nowrap;border-right:1px solid rgba(255,255,255,.18)">' + t +
    (VX.sort === col ? (VX.asc ? ' ▲' : ' ▼') : '') + '</th>';
  const val = d => VX.sort === 'n' ? d.c.n : VX.sort === 'reg' ? d.c.region
    : VX.sort === 'fac' ? d.c.fac : VX.sort === 'ult' ? (d.ult || 0) : d.v;
  const arr = A.cli.slice().sort((a, b) => {
    const x = val(a), y = val(b);
    const c = (typeof x === 'string') ? String(x).localeCompare(String(y), 'es') : (x - y);
    return (VX.asc ? c : -c) || b.v - a.v;
  });
  const mesTxt = idx => { if (!idx) return '—'; const a = Math.floor((idx - 1) / 12), m = (idx - 1) % 12;
    return MESES_ABR[m] + " '" + String(a).slice(2); };
  const filas = arr.map((d, i) => {
    const act = VX.sel === d.c.n;
    const col = VX.COL[d.dueno] || VX.COL.ambos;
    return '<tr id="vx-row-' + vxNorm(d.c.n).replace(/[^A-Z0-9]/g, '') + '" onclick="vxSel(' +
      JSON.stringify(d.c.n).replace(/"/g, '&quot;') + ')" style="cursor:pointer;background:' +
      (act ? 'rgba(255,192,0,.18)' : (i % 2 ? 'var(--bg)' : 'var(--bg2)')) + ';border-left:3px solid ' + col + '">' +
      '<td style="padding:.24rem .45rem;font-size:.6rem;font-weight:600;max-width:190px;overflow:hidden;' +
        'text-overflow:ellipsis;white-space:nowrap;' + SEP + '" title="' + vxEsc(d.c.n) + '">' + vxEsc(d.c.n) + '</td>' +
      '<td style="padding:.24rem .45rem;font-size:.56rem;color:var(--mut);white-space:nowrap;' + SEP + '">' + vxEsc(d.c.region) + '</td>' +
      '<td style="padding:.24rem .45rem;text-align:right;font-size:.62rem;font-weight:700;' +
        'font-variant-numeric:tabular-nums;color:' + col + ';' + SEP + '">' + d.v + '</td>' +
      '<td style="padding:.24rem .45rem;text-align:right;font-size:.56rem;color:var(--mut);white-space:nowrap;' + SEP + '">' + mesTxt(d.ult) + '</td>' +
      '<td style="padding:.24rem .45rem;text-align:right;font-size:.6rem;font-variant-numeric:tabular-nums;color:var(--am);' + SEP + '">' +
        (d.c.fac ? vxMM(d.c.fac) : '—') + '</td>' +
      '<td style="padding:.24rem .45rem;text-align:center;font-size:.55rem">' +
        (d.c.cc ? '<span class="badge bok">Sí</span>' : '<span style="color:var(--mut)">—</span>') + '</td></tr>';
  }).join('');
  const totV = arr.reduce((s, d) => s + d.v, 0), totF = arr.reduce((s, d) => s + d.c.fac, 0);
  box.innerHTML = '<table style="width:100%;border-collapse:collapse;min-width:520px"><thead><tr>' +
    th('CLIENTE', 'n', 'left') + th('REGIÓN', 'reg', 'left') + th('VISITAS', 'v', 'right') +
    th('ÚLTIMA', 'ult', 'right') + th('FACT. ' + ANO_ACTUAL, 'fac', 'right') +
    '<th style="position:sticky;top:0;z-index:2;background:var(--az1);color:#fff;padding:.3rem .45rem;font-size:.54rem">CONTR.</th>' +
    '</tr></thead><tbody>' + (filas || '<tr><td colspan="6" style="padding:1rem;text-align:center;color:var(--mut);font-style:italic">Sin visitas para los filtros elegidos</td></tr>') +
    '</tbody><tfoot><tr style="position:sticky;bottom:0;background:var(--az3);color:#fff;font-weight:700">' +
    '<td colspan="2" style="padding:.28rem .45rem;font-size:.58rem;' + SEP + '">' + arr.length + ' clientes</td>' +
    '<td style="padding:.28rem .45rem;text-align:right;font-size:.62rem;' + SEP + '">' + totV + '</td>' +
    '<td style="' + SEP + '"></td>' +
    '<td style="padding:.28rem .45rem;text-align:right;font-size:.6rem;color:#FFC000;' + SEP + '">' + vxMM(totF) + '</td>' +
    '<td></td></tr></tfoot></table>';
  const lbl = document.getElementById('vx-cli-lbl');
  if (lbl) lbl.textContent = arr.length + ' clientes · clic para fijar uno en el mapa';
}

// ── Ficha del cliente seleccionado ──
function vxDetalleCli(A) {
  const box = document.getElementById('vx-cli-det');
  if (!box) return;
  if (!VX.sel) {
    if (VX.chCli) { VX.chCli.destroy(); VX.chCli = null; }
    box.innerHTML = '<div style="font-size:.58rem;color:var(--mut);text-align:center;padding:.6rem;' +
      'border:1px dashed var(--brd);border-radius:5px">Elige un cliente en el mapa o en la tabla para ver su ficha</div>';
    return;
  }
  const d = A.cli.find(x => x.c.n === VX.sel);
  if (!d) { VX.sel = null; return vxDetalleCli(A); }
  const dato = (l, v2, col) => '<div style="display:flex;justify-content:space-between;gap:.5rem;font-size:.6rem;padding:.12rem 0">' +
    '<span style="color:var(--mut)">' + l + '</span><strong style="color:' + (col || 'var(--txt)') + '">' + v2 + '</strong></div>';
  box.innerHTML =
    '<div style="border:1px solid var(--brd);border-radius:6px;padding:.55rem .7rem;background:var(--bg2)">' +
    '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:.5rem;margin-bottom:.35rem">' +
      '<strong style="font-size:.72rem;color:var(--az1)">' + vxEsc(d.c.n) + '</strong>' +
      '<button class="btn" onclick="vxSel(' + JSON.stringify(d.c.n).replace(/"/g, '&quot;') + ')" style="font-size:.53rem;padding:.1rem .4rem">Quitar</button>' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 .9rem">' +
      dato('Visitas', d.v, VX.COL[d.dueno]) +
      dato('Región', vxEsc(d.c.region) + (d.c.comuna ? ' · ' + vxEsc(d.c.comuna) : '')) +
      dato('Ejecutivos', vxEsc(Object.keys(d.eje).map(e => (VX.NOM[e] || e).split(' ')[0] + ' ' + d.eje[e]).join(' · '))) +
      dato('Actividades', vxEsc(Object.keys(d.tipo).map(t => t + ' ' + d.tipo[t]).join(' · '))) +
      dato('Facturación ' + ANO_ACTUAL, vxMM(d.c.fac), 'var(--am)') +
      dato('De contratos', d.c.fac ? vxMM(d.c.contr) : '—', 'var(--teal)') +
      dato('Equipos instalados', d.c.bi || '—') +
      dato('Contrato vigente', d.c.cc ? 'Sí' : 'No', d.c.cc ? 'var(--gn)' : 'var(--mut)') +
    '</div>' +
    '<div style="position:relative;height:96px;margin-top:.4rem"><canvas id="cVxCli"></canvas></div></div>';
  const ctx = document.getElementById('cVxCli');
  if (ctx && typeof safeChart === 'function') {
    if (VX.chCli) VX.chCli.destroy();
    VX.chCli = safeChart(ctx.getContext('2d'), {
      type: 'bar',
      data: { labels: MESES_ABR.slice(0, MES_CORTE),
        datasets: [{ label: 'Visitas ' + ANO_ACTUAL, data: d.meses.slice(0, MES_CORTE),
          backgroundColor: VX.COL[d.dueno] || VX.COL.ambos, borderRadius: 3 }] },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ' ' + c.parsed.y + ' visitas' } } },
        scales: { x: { grid: { display: false }, ticks: { font: { size: 8 } } },
          y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 8 } }, grid: { color: '#E2E6F0' } } } },
    });
  }
}

// ── Visitas por región ──
function vxRegion(A) {
  const ctx = document.getElementById('cVxReg');
  const regs = A.regs.slice();
  if (ctx && typeof safeChart === 'function') {
    if (VX.chReg) VX.chReg.destroy();
    const top = regs.slice(0, 12);
    const det = (APP_DATA.visitas || {}).det || { ejecutivos: [] };
    const ds = VX.f.eje === 'todos'
      ? det.ejecutivos.map(e => ({ label: VX.NOM[e] || e, data: top.map(r => r.eje[e] || 0),
          backgroundColor: VX.COL[e], borderRadius: 4, stack: 'r' }))
      : [{ label: VX.NOM[VX.f.eje] || VX.f.eje, data: top.map(r => r.v), backgroundColor: VX.COL[VX.f.eje], borderRadius: 4 }];
    VX.chReg = safeChart(ctx.getContext('2d'), {
      type: 'bar', data: { labels: top.map(r => r.region), datasets: ds },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        onClick: (evt, els) => { if (els && els.length) vxSetReg(top[els[0].index].region); },
        plugins: { legend: { display: ds.length > 1, position: 'bottom', labels: { boxWidth: 10, font: { size: 9 } } },
          tooltip: { callbacks: { label: c => ' ' + c.dataset.label + ': ' + c.parsed.x + ' visitas' } } },
        scales: { x: { stacked: ds.length > 1, beginAtZero: true, grid: { color: '#E2E6F0' } },
          y: { stacked: ds.length > 1, grid: { display: false }, ticks: { font: { size: 9 } } } } },
    });
  }

  const box = document.getElementById('vx-reg-tabla');
  if (box) {
    const SEP = 'border-right:1px solid var(--brd)';
    const th = (t, al) => '<th style="position:sticky;top:0;z-index:2;background:var(--az1);color:#fff;padding:.3rem .45rem;' +
      'font-size:.54rem;text-align:' + al + ';white-space:nowrap;border-right:1px solid rgba(255,255,255,.18)">' + t + '</th>';
    const totV = regs.reduce((s, r) => s + r.v, 0), totF = regs.reduce((s, r) => s + r.fac, 0);
    const maxV = Math.max.apply(null, regs.map(r => r.v).concat([1]));
    const td = (v2, extra) => '<td style="padding:.22rem .45rem;text-align:right;font-size:.6rem;' +
      'font-variant-numeric:tabular-nums;' + (extra || '') + SEP + '">' + v2 + '</td>';
    const filas = regs.map((r, i) => {
      const act = VX.f.reg === r.region;
      return '<tr onclick="vxSetReg(' + JSON.stringify(act ? 'todas' : r.region).replace(/"/g, '&quot;') + ')" ' +
        'style="cursor:pointer;background:' + (act ? 'rgba(255,192,0,.18)' : (i % 2 ? 'var(--bg)' : 'var(--bg2)')) + '">' +
        '<td style="padding:.22rem .45rem;font-size:.61rem;font-weight:600;white-space:nowrap;' + SEP + '">' + vxEsc(r.region) + '</td>' +
        td(r.v, 'font-weight:700;color:var(--az1);') +
        '<td style="padding:.22rem .45rem;' + SEP + '"><div style="height:5px;background:var(--gy);border-radius:3px;overflow:hidden">' +
          '<div style="height:100%;width:' + (r.v / maxV * 100) + '%;background:var(--az2)"></div></div></td>' +
        td((r.v / (totV || 1) * 100).toFixed(1) + '%', 'color:var(--mut);') +
        td(r.cli, 'color:var(--mut);') + td(vxN1(r.cli ? r.v / r.cli : 0)) +
        td(r.conContrato, 'color:var(--teal);') +
        td(r.fac ? vxMM(r.fac) : '—', 'color:var(--am);font-weight:700;') +
        td(totF ? (r.fac / totF * 100).toFixed(1) + '%' : '—', 'color:var(--mut);') + '</tr>';
    }).join('');
    const tdF = (v2, col) => '<td style="padding:.28rem .45rem;text-align:right;font-size:.6rem;' +
      'font-variant-numeric:tabular-nums;color:' + (col || '#fff') + ';' + SEP + '">' + v2 + '</td>';
    box.innerHTML = '<table style="width:100%;border-collapse:collapse;min-width:560px"><thead><tr>' +
      th('REGIÓN', 'left') + th('VISITAS', 'right') + th('', 'left') + th('%', 'right') + th('CLIENTES', 'right') +
      th('VIS./CLI.', 'right') + th('CON CONTR.', 'right') + th('FACT. ' + ANO_ACTUAL, 'right') + th('% FACT.', 'right') +
      '</tr></thead><tbody>' + (filas || '<tr><td colspan="9" style="padding:.8rem;text-align:center;color:var(--mut);font-style:italic">Sin datos</td></tr>') +
      '</tbody><tfoot><tr style="position:sticky;bottom:0;background:var(--az3);color:#fff;font-weight:700">' +
      '<td style="padding:.28rem .45rem;font-size:.6rem;' + SEP + '">TOTAL · ' + regs.length + '</td>' +
      tdF(totV) + '<td style="' + SEP + '"></td>' + tdF('100%') +
      tdF(regs.reduce((s, r) => s + r.cli, 0)) +
      tdF(vxN1(regs.reduce((s, r) => s + r.cli, 0) ? totV / regs.reduce((s, r) => s + r.cli, 0) : 0)) +
      tdF(regs.reduce((s, r) => s + r.conContrato, 0), '#7FE8DF') + tdF(vxMM(totF), '#FFC000') + tdF('100%') +
      '</tr></tfoot></table>';
    const lbl = document.getElementById('vx-reg-lbl');
    if (lbl) lbl.textContent = regs.length + ' regiones · ' + vxN0(totV) + ' visitas' +
      (VX.f.reg !== 'todas' ? ' · filtrado en ' + VX.f.reg : '');
  }
}

// ── Evolución mensual ──
function vxEvolucion(A) {
  const meses = MESES_ABR.slice(0, MES_CORTE);
  const act = A.mesAct.slice(0, MES_CORTE), ant = A.mesAnt.slice(0, MES_CORTE);
  let a1 = 0, a2 = 0;
  const acAct = act.map(x => (a1 += x)), acAnt = ant.map(x => (a2 += x));
  const ctx = document.getElementById('cVxEvo');
  if (ctx && typeof safeChart === 'function') {
    if (VX.chEvo) VX.chEvo.destroy();
    VX.chEvo = safeChart(ctx.getContext('2d'), {
      type: 'bar',
      data: { labels: meses, datasets: [
        { label: 'Visitas ' + ANO_ACTUAL, data: act, backgroundColor: 'rgba(0,45,115,.8)', borderRadius: 4, order: 3 },
        { label: 'Visitas ' + (ANO_ACTUAL - 1), data: ant, backgroundColor: 'rgba(184,193,216,.85)', borderRadius: 4, order: 3 },
        { label: 'Acumulado ' + ANO_ACTUAL, data: acAct, type: 'line', borderColor: '#FFC000',
          backgroundColor: 'rgba(255,192,0,.12)', pointRadius: 3, borderWidth: 2.5, tension: .3, yAxisID: 'y1', order: 1 },
        { label: 'Acumulado ' + (ANO_ACTUAL - 1), data: acAnt, type: 'line', borderColor: '#8A93AB',
          borderDash: [5, 4], pointRadius: 0, borderWidth: 2, tension: .3, yAxisID: 'y1', order: 2 },
      ] },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 9 } } } },
        scales: { x: { grid: { display: false } },
          y: { beginAtZero: true, grid: { color: '#E2E6F0' }, title: { display: true, text: 'Visitas del mes', font: { size: 9 }, color: '#6B7BA8' } },
          y1: { position: 'right', beginAtZero: true, grid: { drawOnChartArea: false }, title: { display: true, text: 'Acumulado', font: { size: 9 }, color: '#6B7BA8' } } } },
    });
  }
  const box = document.getElementById('vx-evo-tabla');
  if (box) {
    const SEP = 'border-right:1px solid var(--brd)';
    const th = (t, al) => '<th style="position:sticky;top:0;z-index:2;background:var(--az1);color:#fff;padding:.28rem .45rem;' +
      'font-size:.54rem;text-align:' + al + ';white-space:nowrap;border-right:1px solid rgba(255,255,255,.18)">' + t + '</th>';
    const td = (v2, extra) => '<td style="padding:.22rem .45rem;text-align:right;font-size:.6rem;' +
      'font-variant-numeric:tabular-nums;' + (extra || '') + SEP + '">' + v2 + '</td>';
    const filas = meses.map((m, i) => {
      const vr = ant[i] ? (act[i] - ant[i]) / ant[i] * 100 : null;
      return '<tr style="background:' + (i % 2 ? 'var(--bg)' : 'var(--bg2)') + '">' +
        '<td style="padding:.22rem .45rem;font-size:.61rem;font-weight:600;' + SEP + '">' + m + '</td>' +
        td(act[i] || '—', 'font-weight:700;') + td(ant[i] || '—', 'color:var(--mut);') +
        td(vr == null ? 's/d' : (vr >= 0 ? '+' : '') + vr.toFixed(0) + '%',
           'font-weight:700;color:' + (vr == null ? 'var(--mut)' : vr >= 0 ? 'var(--gn)' : 'var(--rd)') + ';') +
        td(acAct[i], 'color:var(--am);font-weight:700;') + td(acAnt[i] || '—', 'color:var(--mut);') + '</tr>';
    }).join('');
    const t1 = act.reduce((s, x) => s + x, 0), t2 = ant.reduce((s, x) => s + x, 0);
    const vrT = t2 ? (t1 - t2) / t2 * 100 : null;
    const tdF = (v2, col) => '<td style="padding:.28rem .45rem;text-align:right;font-size:.6rem;' +
      'font-variant-numeric:tabular-nums;color:' + (col || '#fff') + ';' + SEP + '">' + v2 + '</td>';
    box.innerHTML = '<div style="overflow-x:auto;max-height:300px;overflow-y:auto">' +
      '<table style="width:100%;border-collapse:collapse;min-width:520px"><thead><tr>' +
      th('MES', 'left') + th(ANO_ACTUAL, 'right') + th(ANO_ACTUAL - 1, 'right') + th('VAR.', 'right') +
      th('ACUM. ' + ANO_ACTUAL, 'right') + th('ACUM. ' + (ANO_ACTUAL - 1), 'right') +
      '</tr></thead><tbody>' + filas + '</tbody><tfoot>' +
      '<tr style="position:sticky;bottom:0;background:var(--az3);color:#fff;font-weight:700">' +
      '<td style="padding:.28rem .45rem;font-size:.6rem;' + SEP + '">Ene–' + MES_CORTE_NOMBRE + '</td>' +
      tdF(t1) + tdF(t2, '#B8C1D8') +
      tdF(vrT == null ? 's/d' : (vrT >= 0 ? '+' : '') + vrT.toFixed(0) + '%', vrT == null ? '#B8C1D8' : vrT >= 0 ? '#7FE8B0' : '#FFB3B3') +
      tdF(t1, '#FFC000') + tdF(t2, '#B8C1D8') + '</tr></tfoot></table></div>' +
      '<p style="font-size:.55rem;color:var(--mut);margin:.45rem 0 0;line-height:1.5">Las dos columnas comparan los ' +
      'mismos meses de cada año y respetan los filtros de ejecutivo, actividad, región y cliente; el filtro de ' +
      'período no las afecta, porque la gracia de esta tabla es justamente comparar los dos años.</p>';
    const lbl = document.getElementById('vx-evo-lbl');
    if (lbl) lbl.textContent = t1 + ' visitas en ' + ANO_ACTUAL + ' vs ' + t2 + ' en ' + (ANO_ACTUAL - 1) +
      (vrT == null ? '' : ' · ' + (vrT >= 0 ? '+' : '') + vrT.toFixed(0) + '%');
  }
}

// ── Cuadre de la facturación ──
// Lo que factura la cartera se reparte en tres: los clientes visitados en el
// período, los que sólo tienen visitas fuera de él y los que no registran
// ninguna. La suma es la facturación del año, así que la tabla de arriba se
// puede leer contra el total del panel sin dudar de si falta alguien.
function vxCuadre(A) {
  const el = document.getElementById('vx-cli-cuadre');
  if (!el) return;
  vxBase();
  const facVis = A.cli.reduce((s, d) => s + d.c.fac, 0);
  const facOtro = VX.facPanel - facVis - VX.facFuera;
  if (VX.f.reg !== 'todas' || VX.f.q) {
    el.innerHTML = 'Facturación de los clientes listados: <strong>' + vxMM(facVis) + '</strong>. El cuadre contra ' +
      'el total del año se muestra sin filtro de región ni búsqueda.';
    return;
  }
  el.innerHTML = 'Cuadre: <strong>' + vxMM(facVis) + '</strong> de los clientes visitados' +
    (Math.abs(facOtro) > 5e4 ? ' + <strong>' + vxMM(facOtro) + '</strong> de los visitados sólo fuera del período' : '') +
    ' + <strong>' + vxMM(VX.facFuera) + '</strong> de ' + (VX.sinVisita || []).length + ' clientes sin ninguna visita' +
    ' = <strong>' + vxMM(VX.facPanel) + '</strong>, la facturación del año del panel.';
}

// ── Productividad por ejecutivo ──
function vxProd(A) {
  const box = document.getElementById('vx-prod-tabla');
  if (!box) return;
  const det = (APP_DATA.visitas || {}).det || { ejecutivos: [] };
  const meses = VX.f.per === 'todo' ? 12 + MES_CORTE : MES_CORTE;
  const filas = det.ejecutivos.map(e => {
    const suyos = A.cli.filter(d => (d.eje[e] || 0) > 0);
    const v = suyos.reduce((s, d) => s + d.eje[e], 0);
    const reg = new Set(suyos.map(d => d.c.region));
    const fac = suyos.reduce((s, d) => s + d.c.fac, 0);
    const solos = suyos.filter(d => d.dueno === e).length;
    const conContr = suyos.filter(d => d.c.cc).length;
    const reuniones = suyos.reduce((s, d) => s + Object.keys(d.tipo)
      .filter(t => vxNorm(t).indexOf('REUNION') >= 0).reduce((x, t) => x + d.tipo[t], 0), 0);
    return { e: e, v: v, cli: suyos.length, solos: solos, reg: reg.size, fac: fac,
             conContr: conContr, reuniones: reuniones };
  }).filter(r => r.v > 0);

  const SEP = 'border-right:1px solid var(--brd)';
  const fila = (lbl, val, ayuda) => '<tr><td style="padding:.24rem .5rem;font-size:.6rem;color:var(--mut);' + SEP + '" ' +
    (ayuda ? 'title="' + vxEsc(ayuda) + '"' : '') + '>' + lbl + '</td>' + val + '</tr>';
  const celda = (v2, col) => '<td style="padding:.24rem .5rem;text-align:right;font-size:.63rem;font-weight:700;' +
    'font-variant-numeric:tabular-nums;color:' + (col || 'var(--txt)') + ';' + SEP + '">' + v2 + '</td>';
  const th = t => '<th style="background:var(--az1);color:#fff;padding:.3rem .5rem;font-size:.55rem;text-align:right;' +
    'border-right:1px solid rgba(255,255,255,.18)">' + t + '</th>';
  box.innerHTML = '<table style="width:100%;border-collapse:collapse"><thead><tr>' +
    '<th style="background:var(--az1);color:#fff;padding:.3rem .5rem;font-size:.55rem;text-align:left;' + SEP + '">INDICADOR</th>' +
    filas.map(r => th((VX.NOM[r.e] || r.e).toUpperCase())).join('') + '</tr></thead><tbody>' +
    fila('Visitas', filas.map(r => celda(vxN0(r.v), VX.COL[r.e])).join('')) +
    fila('Clientes atendidos', filas.map(r => celda(r.cli)).join('')) +
    fila('Clientes exclusivos', filas.map(r => celda(r.solos)).join(''), 'Clientes que en este período visitó sólo este ejecutivo') +
    fila('Regiones', filas.map(r => celda(r.reg)).join('')) +
    fila('Visitas por cliente', filas.map(r => celda(vxN1(r.cli ? r.v / r.cli : 0))).join('')) +
    fila('Visitas por mes', filas.map(r => celda(vxN1(r.v / meses))).join(''), 'Sobre los meses del período elegido') +
    fila('Reuniones', filas.map(r => celda(r.reuniones + ' · ' + (r.v ? Math.round(r.reuniones / r.v * 100) : 0) + '%')).join('')) +
    fila('Clientes con contrato', filas.map(r => celda(r.conContr + ' · ' + (r.cli ? Math.round(r.conContr / r.cli * 100) : 0) + '%')).join('')) +
    fila('Facturación de sus clientes', filas.map(r => celda(vxMM(r.fac), 'var(--am)')).join('')) +
    '</tbody></table>';
  const lbl = document.getElementById('vx-prod-lbl');
  if (lbl) lbl.textContent = VX.f.per === 'todo' ? 'todo el histórico' : 'Ene–' + MES_CORTE_NOMBRE + ' ' + VX.f.per;
}

// ── Dispersión visitas vs facturación ──
// Las medianas se dibujan como plugin: Chart.js no trae anotaciones y cargar
// otra librería por dos líneas no se justifica.
const vxGuias = {
  id: 'vxGuias',
  beforeDatasetsDraw(ch, args, opt) {
    if (!opt || !isFinite(opt.mx) || !isFinite(opt.my)) return;
    const { ctx, chartArea: a, scales } = ch;
    const px = scales.x.getPixelForValue(opt.mx), py = scales.y.getPixelForValue(opt.my);
    ctx.save();
    ctx.fillStyle = 'rgba(212,96,0,.06)';
    ctx.fillRect(a.left, a.top, px - a.left, py - a.top);
    ctx.strokeStyle = 'rgba(107,123,168,.55)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(px, a.top); ctx.lineTo(px, a.bottom);
    ctx.moveTo(a.left, py); ctx.lineTo(a.right, py); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#A34515'; ctx.font = '600 10px Roboto, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Factura mucho · pocas visitas', a.left + 8, a.top + 14);
    ctx.restore();
  },
};

function vxDispersion(A) {
  const ctx = document.getElementById('cVxDisp');
  if (!ctx || typeof safeChart !== 'function') return;
  if (VX.chDisp) VX.chDisp.destroy();
  const pts = A.cli.filter(d => d.c.fac > 0).map(d => ({
    x: d.v, y: +(d.c.fac / 1e6).toFixed(2), n: d.c.n, reg: d.c.region, cc: d.c.cc, dueno: d.dueno }));
  const med = arr => { if (!arr.length) return 0; const o = arr.slice().sort((a, b) => a - b), m = o.length >> 1;
    return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
  VX.chDisp = safeChart(ctx.getContext('2d'), {
    type: 'scatter',
    data: { datasets: [{ label: 'Clientes', data: pts,
      backgroundColor: pts.map(p => (VX.COL[p.dueno] || VX.COL.ambos) + 'B3'),
      borderColor: '#fff', borderWidth: 1.5, pointRadius: 6, pointHoverRadius: 9 }] },
    options: { responsive: true, maintainAspectRatio: false,
      onClick: (evt, els) => { if (els && els.length) vxSel(pts[els[0].index].n); },
      plugins: { legend: { display: false },
        vxGuias: { mx: med(pts.map(p => p.x)), my: med(pts.map(p => p.y)) },
        tooltip: { callbacks: { title: c => c[0].raw.n,
          label: c => [c.raw.reg, c.raw.x + ' visitas', 'Facturación: MM$' + vxN1(c.raw.y),
            c.raw.cc ? 'Con contrato vigente' : 'Sin contrato'] } } },
      scales: { x: { beginAtZero: true, grid: { color: '#E2E6F0' }, ticks: { stepSize: 1, font: { size: 9 } },
          title: { display: true, text: 'Visitas del período', font: { size: 9 }, color: '#6B7BA8' } },
        y: { beginAtZero: true, grid: { color: '#E2E6F0' }, ticks: { font: { size: 9 } },
          title: { display: true, text: 'Facturación del año (MM$)', font: { size: 9 }, color: '#6B7BA8' } } } },
    plugins: [vxGuias],
  });
  const lbl = document.getElementById('vx-disp-lbl');
  if (lbl) lbl.textContent = pts.length + ' clientes con facturación · ' +
    (A.cli.length - pts.length) + ' visitados sin facturación cruzada';
}

// ── Orquestación ──
function vxRender(recentrar) {
  const A = vxAgg();
  vxPintaFiltros();
  vxKpis(A);
  vxMapa(A, recentrar);
  vxTablaCli(A);
  vxDetalleCli(A);
  vxRegion(A);
  vxEvolucion(A);
  vxProd(A);
  vxDispersion(A);
  vxCuadre(A);
}

function vxInit() {
  vsRender();        // seguimiento semanal: realizadas y programadas
  try { vhRender(); } catch(e) { console.error('Hallazgos visitas:', e); }   // principales hallazgos de los comentarios
  vpProgramadas();   // la tarjeta de arriba no depende de los filtros ni del plan
  if (!((APP_DATA.visitas || {}).det || {}).filas) return;
  vxRender(true);
  vpRender();
}

// ═══════════════════════════════════════════════════════════════
// FOCO PLAN RM Y VALPARAÍSO
//
// El mismo análisis de visitas, pero sólo sobre los clientes de la hoja
// Plan RM y Valparaíso (APP_DATA.plan_rm.clientes): cuántos se han visitado,
// de qué grupo y región son, si los visitó el ejecutivo al que les toca por
// comuna y cuánto potencial ST queda sin visitar.
//
// Tiene filtros propios: los de Cobertura Comercial miran toda la cartera y
// mezclarlos obligaría a desarmar uno para mirar el otro.
//
// El cruce de nombres es el mismo de arriba (vxIndice / vxBuscar), desde cada
// cliente del plan hacia los clientes de VISITAS. Dos cuentas del plan pueden
// calzar con el mismo cliente visitado —la misma institución con dos cuentas—;
// en los totales esas visitas se cuentan una sola vez.
// ═══════════════════════════════════════════════════════════════
const VP = {
  f: { per: String(typeof ANO_ACTUAL !== 'undefined' ? ANO_ACTUAL : 2026), eje: 'todos', reg: 'todas', g: 'todos',
       est: 'todos', q: '' },
  sort: 'g', asc: true,
  cruce: null,        // por cliente del plan: índice del cliente en visitas.det, o -1
  detPlan: null,      // por cliente de visitas.det: índices de clientes del plan
  chEvo: null,
  abG: {},            // filas abiertas de «Cobertura por grupo y región»
  abD: {},            // filas abiertas de «A dónde van las visitas»
};

// Detalle de una fila abierta: los clientes visitados, de más a menos visitas.
// it: [{ n, sub, v, eje: {ejecutivo: visitas}, ult, pot }]
function vpDetalle(it, nCol, col, pie) {
  const ejes = APP_DATA.visitas.det.ejecutivos;
  const conPot = it.some(x => x.pot != null), conUlt = it.some(x => x.ult != null);
  const th = (t, al) => '<th style="padding:.2rem .4rem;font-size:.52rem;color:var(--mut);text-align:' + al +
    ';border-bottom:1px solid var(--brd);white-space:nowrap">' + t + '</th>';
  const td = (v, al, ex) => '<td style="padding:.16rem .4rem;font-size:.58rem;text-align:' + al +
    ';font-variant-numeric:tabular-nums;border-bottom:1px dotted var(--brd);' + (ex || '') + '">' + v + '</td>';
  const mesTxt = idx => { if (!idx) return '—'; const a = Math.floor((idx - 1) / 12), m = (idx - 1) % 12;
    return MESES_ABR[m] + " '" + String(a).slice(2); };
  it = it.slice().sort((a, b) => b.v - a.v || a.n.localeCompare(b.n, 'es'));
  const cuerpo = it.length ? it.map((x, i) => '<tr>' +
      td('<span style="color:var(--mut)">' + (i + 1) + '</span>', 'right') +
      td('<strong>' + vxEsc(x.n) + '</strong>' + (x.sub ? ' <span style="color:var(--mut);font-size:.53rem">· ' + vxEsc(x.sub) + '</span>' : ''), 'left') +
      td('<strong style="color:' + col + '">' + x.v + '</strong>', 'right') +
      ejes.map(e => td(x.eje[e] || '—', 'right', 'color:' + (VX.COL[e] || 'var(--txt)') + ';')).join('') +
      (conUlt ? td(mesTxt(x.ult), 'right', 'color:var(--mut);') : '') +
      (conPot ? td(x.pot ? vxMM(x.pot) : '—', 'right', 'color:var(--am);') : '') + '</tr>').join('')
    : '<tr><td colspan="9" style="padding:.4rem;font-size:.58rem;color:var(--mut);font-style:italic">Sin clientes visitados en el período</td></tr>';
  return '<tr class="vp-det"><td colspan="' + nCol + '" style="padding:.3rem .6rem .5rem 1.4rem;background:var(--bg);border-left:3px solid ' + col + '">' +
    '<table style="border-collapse:collapse;min-width:520px"><thead><tr>' + th('#', 'right') + th('CLIENTE VISITADO', 'left') + th('VISITAS', 'right') +
    ejes.map(e => th(vxEsc((VX.NOM[e] || e).split(' ')[0]).toUpperCase(), 'right')).join('') +
    (conUlt ? th('ÚLTIMA', 'right') : '') + (conPot ? th('POT. ST', 'right') : '') + '</tr></thead><tbody>' + cuerpo + '</tbody></table>' +
    (pie ? '<div style="font-size:.53rem;color:var(--mut);margin-top:.25rem">' + pie + '</div>' : '') + '</td></tr>';
}
function vpAbreG(k) { VP.abG[k] = !VP.abG[k]; vpGrupos(vpAgg()); }
function vpAbreD(k) { VP.abD[k] = !VP.abD[k]; vpDestinos(); }
const VP_GCOL = { 1: '#002D73', 2: '#B86E00', 3: '#2E7D4F' };   // los de la hoja Plan RM
const VP_GNOM = { 1: 'Grupo 1 · Top potencial ST', 2: 'Grupo 2 · Top camas', 3: 'Grupo 3 · Clientes retail' };

// Nombres del plan (BASE INSTALADA) que VISITAS escribe de otra forma y que la
// regla de palabras no alcanza a juntar. Revisados a mano (30-09-2026).
const VP_ALIAS = {
  'CENTRAL ODONTOLOGICA PRIMERA ZONA NAVAL VINA': 'CENTRAL ODONTOLOGICA PRIMERA ZONA NAVAL',
  'CENTRO OFTALMOLOGICO DR EDGARDO CARRENO SPA': 'CENTRO OFTALMOLOGICO DR. E. CARRENO SPA',
  'DIRECCION AERONAUTICA CIVIL': 'DIRECCION GENERAL DE AERONAUTICA CIVIL',
  'INSTITUTO NACIONAL DE GERIATRIA': 'INSTITUTO NACIONAL DE GERIATRIA PRESIDENTE EDO FREI MONTALVA',
  'UNIVERSIDAD SAN SEBASTIAN SEDE BELLAVISTA': 'UNIVERSIDAD SAN SEBASTIAN',
  'CLINICA MEDS LA DEHESA SPA': 'CLINICA MEDS LTDA',
  'CLINICA UNIVERSIDAD DE DESARROLLO': 'UNIVERSIDAD DEL DESARROLLO',
  // Top 10 del plan escritos con su razón social en VISITAS (revisado el 30-10-2026).
  'ACHS': 'ASOCIACION CHILENA DE SEGURIDAD',
  'HOSPITAL CLINICO IST VINA DEL MAR': 'INSTITUTO DE SEGURIDAD DEL TRABAJO',
  // Excluidos del plan por contrato, escritos distinto en VISITAS.
  'POSTA CENTRAL': 'HOSPITAL DE URGENCIA ASISTENCIA PUBLICA DR. ALEJANDRO DEL RIO',
  // Escritos distinto en VISITAS que en Base Instalada (revisado el 16-10-2026).
  'CLINICA ESTETICA ESTORIL': 'CLINICA ESTORIL',
  'CORPORACION DE SALUD PDI O CORPSALUD': 'CORPORACION DE SALUD PDI',
};
// Cliente de VISITAS que calza con dos cuentas posibles —DIPRECA, del plan, y
// HOSPITAL DIPRECA, con contrato—. Sin confirmar va a «Otras regiones», junto
// con los que no tienen región (criterio acordado, 30-09-2026).
const VP_DUDA = { 'DIPRECA FONDO HOSPITAL': 1 };
// Región de clientes de VISITAS que ninguna fuente ubica, o que el mapa ubica
// mal (Redsalud Elqui es de La Serena). Revisado a mano (30-09-2026).
const VP_REG = {
  'CLINICA VESPUCIO SPA': 'Metropolitana', 'CENTRAL ODONTOLOGICA FACH': 'Metropolitana',
  'FUNDACION COANIQUEM': 'Metropolitana', 'REDSALUD ELQUI': 'Coquimbo',
  'INMOBILIARIA AS EL MAULE SPA': 'Maule', 'CIRUGIA DIGESTIVA AUSTRAL SPA': 'Magallanes',
  'HOSPITAL DE PUERTO NATALES': 'Magallanes', 'HOSPITAL PUERTO OCTAY': 'Los Lagos',
};

function vpPlan() { return (APP_DATA.plan_rm && APP_DATA.plan_rm.clientes) ? APP_DATA.plan_rm : null; }

function vpCruce() {
  if (VP.cruce) return;
  const P = vpPlan(), det = (APP_DATA.visitas || {}).det;
  const idx = vxIndice(det.clientes.map((n, i) => ({ n: n, i: i })), o => o.n);
  VP.detPlan = det.clientes.map(() => []);
  VP.cruce = P.clientes.map((u, j) => {
    let h = vxBuscar(idx, u.n);
    if (!h && VP_ALIAS[vxNorm(u.n)]) h = vxBuscar(idx, VP_ALIAS[vxNorm(u.n)]);
    if (!h) return -1;
    VP.detPlan[h.i].push(j);
    return h.i;
  });
  // Destino de cada cliente de VISITAS, para la tabla «A dónde van las
  // visitas»: del plan, excluido por contrato, o fuera del plan según región.
  const excl = new Set();
  (P.excluidos || []).forEach(e => {
    let h = vxBuscar(idx, e.n);
    if (!h && VP_ALIAS[vxNorm(e.n)]) h = vxBuscar(idx, VP_ALIAS[vxNorm(e.n)]);
    if (h) excl.add(h.i);
  });
  const REGS = P.regiones || ['Metropolitana', 'Valparaíso'];
  const base = vxBase();
  VP.destino = det.clientes.map((n, i) => {
    if (VP_DUDA[vxNorm(n)]) return 'otras';
    if (VP.detPlan[i].length) return 'g' + Math.min.apply(null, VP.detPlan[i].map(j => P.clientes[j].g));
    if (excl.has(i)) return 'contrato';
    const reg = VP_REG[vxNorm(n)] || (base[i] && base[i].region) || 'Sin región';
    return REGS.indexOf(reg) >= 0 ? 'sinpot' : 'otras';
  });
}

// El plan escribe «Eglys Ramírez» y VISITAS «Eglys Ramirez».
const vpEjeDet = nom => {
  const det = (APP_DATA.visitas || {}).det || { ejecutivos: [] };
  return det.ejecutivos.find(e => vxNorm(e) === vxNorm(nom)) || nom;
};

function vpAgg() {
  const P = vpPlan(), det = APP_DATA.visitas.det, base = vxBase();
  vpCruce();
  const REGS = P.regiones || ['Metropolitana', 'Valparaíso'];
  const pasa = u => (VP.f.reg === 'todas' || u.r === VP.f.reg) && (VP.f.g === 'todos' || String(u.g) === VP.f.g);
  const cli = P.clientes.map((u, j) => ({ u: u, j: j, v: 0, eje: {}, ult: null, v25: 0, v26: 0 }));
  const mesAct = new Array(12).fill(0), mesAnt = new Array(12).fill(0);
  const mesEje = {};
  det.ejecutivos.forEach(e => { mesEje[e] = new Array(12).fill(0); });
  let tot = 0, totAct = 0, totAnt = 0, totZona = 0;

  det.filas.forEach(f => {
    const eje = det.ejecutivos[f[0]], ano = f[3], mes = f[4], n = f[5];
    if (VP.f.eje !== 'todos' && eje !== VP.f.eje) return;
    const esAct = ano === ANO_ACTUAL && mes <= MES_CORTE;
    const esAnt = ano === ANO_ACTUAL - 1 && mes <= MES_CORTE;
    const cuenta = vpEnPeriodo(ano, mes, f[6]);
    // Visitas del período en las dos regiones del plan, sean o no del plan:
    // dicen qué parte del trabajo en la zona se va a la cartera del plan.
    const c = base[f[1]];
    if (cuenta && c && REGS.indexOf(c.region) >= 0 && (VP.f.reg === 'todas' || c.region === VP.f.reg)) totZona += n;

    const js = (VP.detPlan[f[1]] || []).filter(j => pasa(P.clientes[j]));
    if (!js.length) return;
    if (esAct) { mesAct[mes - 1] += n; mesEje[eje][mes - 1] += n; totAct += n; }
    if (esAnt) { mesAnt[mes - 1] += n; totAnt += n; }
    if (cuenta) tot += n;
    js.forEach(j => {
      const d = cli[j];
      if (esAct) d.v26 += n;
      if (esAnt) d.v25 += n;
      if (!cuenta) return;
      d.v += n;
      d.eje[eje] = (d.eje[eje] || 0) + n;
      const idx = ano * 12 + mes;
      if (d.ult == null || idx > d.ult) d.ult = idx;
    });
  });
  // Si el cliente de visitas se contó dentro de la zona pero su región salió
  // de otra fuente, la parte del plan podría superar a la zona: se acota.
  totZona = Math.max(totZona, tot);
  return { cli: cli.filter(d => pasa(d.u)), tot: tot, totAct: totAct, totAnt: totAnt, totZona: totZona,
           mesAct: mesAct, mesAnt: mesAnt, mesEje: mesEje, REGS: REGS };
}

// ── Filtros ──
function vpBotones(id, opts, activo, fn) {
  const b = document.getElementById(id);
  if (!b) return;
  b.innerHTML = opts.map(o => '<button class="btn' + (String(o.k) === String(activo) ? ' on' : '') + '" onclick="' + fn + '(' +
    JSON.stringify(o.k).replace(/"/g, '&quot;') + ')" style="font-size:.57rem;padding:.16rem .5rem' +
    (o.col ? ';border-left:2px solid ' + o.col : '') + '">' + vxEsc(o.t) + '</button>').join('');
}
function vpPintaFiltros(A) {
  const det = APP_DATA.visitas.det;
  vpBotones('vp-f-per', [{ k: String(ANO_ACTUAL), t: ANO_ACTUAL + ' · Ene–' + MES_CORTE_NOMBRE },
    { k: String(ANO_ACTUAL - 1), t: (ANO_ACTUAL - 1) + ' · Ene–' + MES_CORTE_NOMBRE },
    { k: 'todo', t: 'Todo el histórico' }, { k: 'rango', t: 'Rango de fechas' }], VP.f.per, 'vpSet.bind(null,\'per\')');
  vpBotones('vp-f-eje', [{ k: 'todos', t: 'Ambos' }].concat(det.ejecutivos.map(e =>
    ({ k: e, t: VX.NOM[e] || e, col: VX.COL[e] }))), VP.f.eje, 'vpSet.bind(null,\'eje\')');
  vpBotones('vp-f-reg', [{ k: 'todas', t: 'Ambas' }].concat(A.REGS.map(r =>
    ({ k: r, t: r === 'Metropolitana' ? 'RM' : r }))), VP.f.reg, 'vpSet.bind(null,\'reg\')');
  vpBotones('vp-f-g', [{ k: 'todos', t: 'Todos' }, { k: '1', t: 'Grupo 1', col: VP_GCOL[1] },
    { k: '2', t: 'Grupo 2', col: VP_GCOL[2] }, { k: '3', t: 'Grupo 3', col: VP_GCOL[3] }], VP.f.g, 'vpSet.bind(null,\'g\')');
}
function vpSet(campo, v) { VP.f[campo] = v; vpRender(); }
function vpSetQ(v) { VP.f.q = v; vpTabla(vpAgg()); }
function vpSetEst(v) { VP.f.est = v; vpTabla(vpAgg()); }
function vpSort(col) { if (VP.sort === col) VP.asc = !VP.asc; else { VP.sort = col; VP.asc = col === 'n' || col === 'g'; } vpTabla(vpAgg()); }

// ── KPIs ──
function vpKpis(A) {
  const box = document.getElementById('vp-kpi');
  if (!box) return;
  const P = vpPlan();
  const n = A.cli.length, vis = A.cli.filter(d => d.v > 0);
  const pot = A.cli.reduce((s, d) => s + (d.u.pot || 0), 0), potVis = vis.reduce((s, d) => s + (d.u.pot || 0), 0);
  // «Por su responsable»: la visita la hizo el ejecutivo que tiene al cliente
  // por comuna en el plan.
  const porResp = vis.filter(d => (d.eje[vpEjeDet(d.u.resp)] || 0) > 0).length;
  const varPct = (VP.f.per === String(ANO_ACTUAL) && A.totAnt) ? (A.totAct - A.totAnt) / A.totAnt * 100 : null;
  const k = (col, val, lbl, sub) => '<div class="kpi" style="--kc:' + col + '"><div class="kpi-lbl">' + lbl + '</div>' +
    '<div class="kpi-val">' + val + '</div><div class="kpi-sub">' + sub + '</div></div>';
  box.innerHTML =
    k('var(--az3)', vxN0(n), 'Clientes del plan',
      A.REGS.map(r => vxN0(A.cli.filter(d => d.u.r === r).length) + (r === 'Metropolitana' ? ' RM' : ' Valparaíso')).join(' · ')) +
    k('#7A1FAA', vxN0(vis.length), 'Clientes visitados',
      (n ? (vis.length / n * 100).toFixed(0) : 0) + '% de cobertura · ' + vxN0(n - vis.length) + ' sin visita') +
    k('var(--az1)', vxN0(A.tot), 'Visitas a clientes del plan',
      (A.totZona ? (A.tot / A.totZona * 100).toFixed(0) + '% de las ' + vxN0(A.totZona) + ' visitas en la zona' : 'sin visitas en la zona') +
      (varPct == null ? '' : ' · ' + (varPct >= 0 ? '+' : '') + varPct.toFixed(0) + '% vs ' + (ANO_ACTUAL - 1))) +
    k('var(--am)', vxMM(potVis), 'Potencial ST visitado',
      (pot ? (potVis / pot * 100).toFixed(0) : 0) + '% de ' + vxMM(pot) + ' · quedan ' + vxMM(pot - potVis)) +
    k('var(--teal)', vxN0(porResp), 'Visitados por su responsable',
      'de ' + vis.length + ' visitados · el resto lo visitó el otro ejecutivo');

  const res = document.getElementById('vp-f-res');
  if (res) res.innerHTML = '<strong>' + vxN0(A.tot) + '</strong> visitas · <strong>' + vis.length + '</strong> de <strong>' +
    n + '</strong> clientes del plan visitados';

  // Agenda del plan: arranca en P.inicio. Las visitas registradas antes de esa
  // fecha son la línea base; cuando la hoja VISITAS traiga meses dentro de la
  // agenda, se mide cuántos clientes agendados ya se visitaron.
  const nota = document.getElementById('vp-agenda');
  if (nota) {
    const AG = P.agenda || [];
    const corte = ANO_ACTUAL * 12 + MES_CORTE;
    const mesDe = iso => { const p = String(iso).split('-'); return (+p[0]) * 12 + (+p[1]); };
    const venc = AG.filter(a => mesDe(a.f) <= corte && A.cli.some(d => d.j === a.c));
    const ini = AG.length ? AG[0].f.split('-').reverse().join('/') : '—';
    if (!venc.length) {
      nota.innerHTML = 'La agenda del plan parte el <strong>' + ini + '</strong> y la hoja VISITAS llega hasta <strong>' +
        MES_CORTE_NOMBRE + ' ' + ANO_ACTUAL + '</strong>: todo lo de esta sección es la <strong>línea base</strong> antes ' +
        'del plan. Cuando se carguen visitas desde esa fecha, aquí se mide el cumplimiento de la agenda.';
    } else {
      const cumple = venc.filter(a => {
        const d = A.cli.find(x => x.j === a.c);
        return d && d.ult != null && d.ult >= mesDe(a.f);
      }).length;
      nota.innerHTML = 'Cumplimiento de la agenda al corte (' + MES_CORTE_NOMBRE + ' ' + ANO_ACTUAL + '): <strong>' + cumple +
        '</strong> de <strong>' + venc.length + '</strong> visitas agendadas tienen una visita registrada ese mes o después (' +
        (cumple / venc.length * 100).toFixed(0) + '%). VISITAS viene por mes, así que se mide por mes y no por día.';
    }
  }
}

// ── Visitas programadas: las de la hoja VISITAS con fecha futura, a 15 días desde hoy ──
// El extractor separa de los conteos las filas de VISITAS con fecha posterior a su
// corrida y las deja en APP_DATA.visitas.programadas. Región, comuna, potencial y
// grupo se buscan por el nombre del cliente: primero en el plan RM/Valparaíso y,
// si no está, en Base Instalada y Mapa Clientes.
let VP_PROG_ORD = { col: null, asc: true };   // sin columna: el orden de la hoja
function vpProgOrden(col) {
  // Fecha parte ascendente y Potencial ST descendente; un segundo clic invierte.
  if (VP_PROG_ORD.col === col) VP_PROG_ORD.asc = !VP_PROG_ORD.asc;
  else VP_PROG_ORD = { col: col, asc: col !== 'pot' };
  vpProgramadas();
}
const VP_TARIFA_BI = { esterilizacion: 2043239, endoscopia: 898585, dental: 612671 };   // = _BI_TARIFA
let VP_PROG_IDX = null;
// Comunas que no están en el plan ni en Mapa Clientes y se buscaron en internet (clave: nombre normalizado).
// Superintendencia de Salud, registro de prestadores: Clínica Vespucio, Serafín Zamora 190.
const VP_COMUNA_WEB = {
  'CLINICA VESPUCIO SPA': 'La Florida',
  'CORPORACION MUNICIPAL DESARROLLO CERRO NAVIA': 'Cerro Navia',
  'ILUSTRE MUNICIPALIDAD DE CERRO NAVIA': 'Cerro Navia',
};
// Región de clientes que no están en ninguna hoja del Excel (clave: nombre normalizado). La comuna
// sale de VP_COMUNA_WEB, así que acá sólo van los que ahí tienen su comuna.
const VP_REGION_MANUAL = {
  'CORPORACION MUNICIPAL DESARROLLO CERRO NAVIA': 'Metropolitana',
  'ILUSTRE MUNICIPALIDAD DE CERRO NAVIA': 'Metropolitana',
};

function vpProgDatosCliente(nombre) {
  if (!VP_PROG_IDX) {
    const P = vpPlan();
    VP_PROG_IDX = {
      plan: vxIndice(P ? P.clientes : [], u => u.n),
      excl: vxIndice(P ? (P.excluidos || []) : [], e => e.n),   // clientes con contrato Activado, fuera del plan
      bi: vxIndice(((APP_DATA.base_instalada || {}).clientes) || [], c => c.nombre),
      mapa: vxIndice(window.MAPA_DATA || [], m => m.n),
    };
  }
  const ix = VP_PROG_IDX;
  const alias = VP_ALIAS[vxNorm(nombre)];
  const u = vxBuscar(ix.plan, nombre) || (alias ? vxBuscar(ix.plan, alias) : null);
  const b = vxBuscar(ix.bi, nombre), m = vxBuscar(ix.mapa, nombre);
  const ex = u ? null : (vxBuscar(ix.excl, nombre) || (alias ? vxBuscar(ix.excl, alias) : null));
  const contrato = !u && !!(ex || (b && b.cv));
  let region = '', com = '', pot = null, g = null;
  if (u) { region = u.r; com = u.com || ''; pot = u.pot || 0; g = u.g; }
  if (!region && ex && ex.r) region = ex.r;
  if (!u && b) {
    pot = b.cv ? 0 : Object.keys(VP_TARIFA_BI).reduce((t, k) => t + (b[k] || 0) * VP_TARIFA_BI[k], 0);
  }
  if (!region && m && m.region && m.region !== 'Sin región') region = m.region;
  if (!region && b && b.region && b.region !== 'Sin región') region = b.region;
  if (!region) region = vxRegionPorNombre(nombre) || '';
  if (!region) region = VP_REGION_MANUAL[vxNorm(nombre)] || '';
  // Comuna: plan > Mapa Clientes > búsqueda en internet.
  if (!com && m && m.comuna) com = m.comuna;
  if (!com) com = VP_COMUNA_WEB[vxNorm(nombre)] || '';
  if (contrato) pot = 0;
  return { region: region ? vxRegNom(region) : 'Sin región', com: com, pot: pot, g: g, contrato: contrato };
}

// ── Ubicación de cada visita programada ──
// Orden: plan RM/Valparaíso > Cartera ST (coordenadas por dirección o establecimiento) > Mapa Clientes >
// centro de la comuna (promedio de los clientes con ubicación en esa comuna) > centro de la región.
const VP_UBIC_PRECISA = { 'Dirección del cliente': 1, 'Establecimiento DEIS': 1, 'Base Mapa': 1, 'Mapa Clientes': 1 };
function vpProgGeo(nombre, d) {
  const ix = VP_PROG_IDX;
  if (!ix.car) {
    ix.car = vxIndice(((APP_DATA.cartera_st || {}).clientes) || [], c => c.n);
    const acc = {};
    const suma = (com, lat, lon, prec) => {
      if (!com || lat == null || prec === 'Aproximada (centro de la región)') return;
      const k = vxNorm(com), a = acc[k] || (acc[k] = { la: 0, lo: 0, n: 0 });
      a.la += lat; a.lo += lon; a.n++;
    };
    (((APP_DATA.cartera_st || {}).clientes) || []).forEach(c => suma(c.com, c.lat, c.lon, c.prec));
    ((vpPlan() || {}).clientes || []).forEach(c => suma(c.com, c.lat, c.lon, c.prec));
    ix.com = {};
    Object.keys(acc).forEach(k => { ix.com[k] = { lat: acc[k].la / acc[k].n, lon: acc[k].lo / acc[k].n }; });
  }
  const alias = VP_ALIAS[vxNorm(nombre)];
  const u = vxBuscar(ix.plan, nombre) || (alias ? vxBuscar(ix.plan, alias) : null);
  const c = vxBuscar(ix.car, nombre) || (alias ? vxBuscar(ix.car, alias) : null);
  const m = vxBuscar(ix.mapa, nombre);
  const de = o => ({ lat: o.lat, lon: o.lon, prec: o.prec || '', dir: o.dir || '' });
  let g = null;
  if (u && u.lat != null) g = de(u);
  if (!g && c && c.lat != null) g = de(c);
  if (g && !g.dir && c && c.dir) g.dir = c.dir;
  if (!g && m && m.lat != null) g = { lat: m.lat, lon: m.lon, prec: 'Mapa Clientes', dir: '' };
  if (g && g.prec === 'Aproximada (centro de la región)') g = null;     // peor que el centro de la comuna, si se conoce
  if (!g && d.com && ix.com[vxNorm(d.com)]) g = { lat: ix.com[vxNorm(d.com)].lat, lon: ix.com[vxNorm(d.com)].lon, prec: 'Centro de la comuna', dir: '' };
  if (!g && typeof _BI_GEO !== 'undefined' && _BI_GEO[d.region]) g = { lat: _BI_GEO[d.region].lat, lon: _BI_GEO[d.region].lon, prec: 'Centro de la región', dir: '' };
  if (g) g.aprox = !VP_UBIC_PRECISA[g.prec];
  return g;
}

// ── Estado de los filtros de la tarjeta ──
const VP_PF = { eje: 'todas', fecha: 'todos', sem: 'todo' };    // responsable y día elegido en el mapa
let VP_MAP = null, VP_CLUS = null, VP_CHART = null, VP_MARCAS = [];

// Ventana móvil: de hoy a hoy + 15 días. La usan la tabla, el gráfico y el mapa. El selector de
// semana la recorta a la semana actual (hoy hasta el domingo) o a la próxima (lunes a domingo).
function vpProgVentana() {
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
  const fin = new Date(hoy); fin.setDate(fin.getDate() + 15);
  const lun = new Date(hoy); lun.setDate(lun.getDate() - ((lun.getDay() + 6) % 7));     // lunes de esta semana
  const sem = (n) => { const a = new Date(lun), b = new Date(lun); a.setDate(a.getDate() + 7 * n); b.setDate(b.getDate() + 7 * n + 6); return [iso(a), iso(b)]; };
  let r0 = iso(hoy), r1 = iso(fin);
  if (VP_PF.sem === 'actual') r1 = sem(0)[1] < r1 ? sem(0)[1] : r1;
  if (VP_PF.sem === 'prox') { r0 = sem(1)[0]; r1 = sem(1)[1] < r1 ? sem(1)[1] : r1; }
  const fechas = [];
  for (let d = new Date(hoy); d <= fin; d.setDate(d.getDate() + 1)) { const f = iso(d); if (f >= r0 && f <= r1) fechas.push(f); }
  return { d0: r0, d1: r1, fechas: fechas, base0: iso(hoy), base1: iso(fin) };
}
function vpProgSem(k) { VP_PF.sem = k; VP_PF.fecha = 'todos'; vpProgramadas(); }
// Única fuente de la tarjeta: las visitas de la ventana, con el filtro de responsable.
function vpProgLista() {
  const PR = (APP_DATA.visitas || {}).programadas || [], W = vpProgVentana();
  return PR.filter(v => v.f >= W.d0 && v.f <= W.d1 && (VP_PF.eje === 'todas' || v.e === VP_PF.eje))
    .map(v => ({ v: v, d: vpProgDatosCliente(v.c) }));
}
function vpProgEje(e) { VP_PF.eje = e; vpProgramadas(); }
function vpProgFecha(f) {
  VP_PF.fecha = (!f || f === 'todos' || f === VP_PF.fecha) ? 'todos' : f;
  vpProgramadas();
}
const vpFmtF = s => s.split('-').reverse().join('/');
const vpDiaCorto = s => { const d = new Date(s + 'T12:00:00'); return d.toLocaleDateString('es-CL', { weekday: 'short' }).replace('.', '') + ' ' + s.slice(8) + '/' + s.slice(5, 7); };
const vpDiaLargo = s => { const d = new Date(s + 'T12:00:00'); return d.toLocaleDateString('es-CL', { weekday: 'long' }) + ' ' + vpFmtF(s); };

// ── Gráfico: visitas por día y responsable ──
function vpProgGrafico(lst, W) {
  const cv = document.getElementById('vp-prog-chart');
  if (!cv || !window.Chart) return;
  const ejes = Object.keys(VX.NOM).filter(e => VP_PF.eje === 'todas' || e === VP_PF.eje);
  const sel = VP_PF.fecha;
  const ds = ejes.map(e => ({
    label: VX.NOM[e], data: W.fechas.map(f => lst.filter(x => x.v.e === e && x.v.f === f).length),
    backgroundColor: VX.COL[e], borderRadius: 3,
    borderColor: W.fechas.map(f => f === sel ? '#FFC000' : VX.COL[e]),     // el día elegido en el mapa lleva borde dorado
    borderWidth: W.fechas.map(f => f === sel ? 3 : 0),
  }));
  if (VP_CHART) { VP_CHART.destroy(); VP_CHART = null; }
  VP_CHART = new Chart(cv.getContext('2d'), {
    type: 'bar',
    data: { labels: W.fechas.map(vpDiaCorto), datasets: ds },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      interaction: { mode: 'index', intersect: true },
      categoryPercentage: .7, barPercentage: .7,
      // Un clic en cualquier parte de la columna del día (aunque esa barra sea 0) elige ese día.
      onClick: (ev, els, ch) => {
        const col = ch.getElementsAtEventForMode(ev, 'index', { intersect: false }, true);
        if (col.length) vpProgFecha(W.fechas[col[0].index]);
      },
      onHover: (ev, els) => { ev.native.target.style.cursor = 'pointer'; },
      plugins: {
        legend: { position: 'top', align: 'end', labels: { boxWidth: 12, font: { size: 10 } } },
        tooltip: { callbacks: {
          title: c => vpDiaLargo(W.fechas[c[0].dataIndex]),
          label: c => c.dataset.label + ': ' + c.raw + (c.raw === 1 ? ' visita' : ' visitas'),
          footer: c => {
            const t = c.reduce((s, x) => s + x.raw, 0);
            return c.length > 1 ? 'Total: ' + t + (t === 1 ? ' visita' : ' visitas') : '';
          },
        } },
      },
      // Barras apiladas: cada día es una sola columna con las visitas de los dos ejecutivos.
      scales: {
        x: { stacked: true, grid: { color: '#E2E6F0' }, ticks: { font: { size: 9 }, maxRotation: 60, minRotation: 0 } },
        y: { stacked: true, beginAtZero: true, suggestedMax: 3, grid: { color: '#E2E6F0' }, ticks: { precision: 0, stepSize: 1, font: { size: 9 } },
             title: { display: true, text: 'Visitas programadas', font: { size: 9 }, color: '#6B7BA8' } },
      },
    },
  });
}

// ── Mapa: un pin por visita, con agrupación al alejar y despliegue al acercar ──
function vpPin(col) {
  return L.divIcon({
    className: 'vp-pin', iconSize: [26, 34], iconAnchor: [13, 33], popupAnchor: [0, -30],
    html: '<svg width="26" height="34" viewBox="0 0 26 34" xmlns="http://www.w3.org/2000/svg"><path d="M13 1C6.4 1 1.5 6 1.5 12.4 1.5 21 13 33 13 33S24.5 21 24.5 12.4C24.5 6 19.6 1 13 1z" ' +
      'fill="' + col + '" stroke="#fff" stroke-width="2"/><circle cx="13" cy="12.5" r="4.5" fill="#fff"/></svg>',
  });
}
function vpProgMapa(lst) {
  const cont = document.getElementById('vp-prog-mapa');
  if (!cont || !window.L) return;
  if (!VP_MAP) {
    VP_MAP = L.map('vp-prog-mapa', { zoomControl: true, scrollWheelZoom: false }).setView([-33.9, -71.0], 8);
    if (window.mapaTiles) mapaTiles(VP_MAP);
    VP_CLUS = L.markerClusterGroup ? L.markerClusterGroup({ showCoverageOnHover: false, spiderfyOnMaxZoom: true, maxClusterRadius: 38 })
                                   : L.layerGroup();
    VP_CLUS.addTo(VP_MAP);
  }
  VP_CLUS.clearLayers();
  VP_MARCAS = [];
  let sinUbic = 0;
  const nom = e => VX.NOM[e] || e;
  lst.forEach(x => {
    const g = vpProgGeo(x.v.c, x.d);
    if (!g) { sinUbic++; return; }
    const html = '<div style="font-size:.7rem;line-height:1.55;min-width:210px">' +
      '<div style="font-weight:700;color:#002D73;margin-bottom:.2rem">' + vxEsc(x.v.c) + '</div>' +
      '<div><strong>Fecha:</strong> ' + vpDiaLargo(x.v.f) + '</div>' +
      '<div><strong>Responsable:</strong> <span style="color:' + (VX.COL[x.v.e] || 'inherit') + ';font-weight:600">' + vxEsc(nom(x.v.e)) + '</span></div>' +
      '<div><strong>Comuna:</strong> ' + vxEsc(x.d.com || '—') + '</div>' +
      '<div><strong>Región:</strong> ' + vxEsc(x.d.region) + '</div>' +
      (g.dir ? '<div><strong>Dirección:</strong> ' + vxEsc(g.dir) + '</div>' : '') +
      (x.v.t ? '<div><strong>Actividad:</strong> ' + vxEsc(x.v.t) + '</div>' : '') +
      (g.aprox ? '<div style="color:var(--mut);font-size:.6rem;margin-top:.2rem">Ubicación aproximada (' + vxEsc(g.prec.toLowerCase()) + ')</div>' : '') +
      '</div>';
    const mk = L.marker([g.lat, g.lon], { icon: vpPin(VX.COL[x.v.e] || '#003F7F'), title: x.v.c }).bindPopup(html);
    mk._vpF = x.v.f;
    VP_MARCAS.push(mk);
    if (VP_PF.fecha === 'todos' || VP_PF.fecha === x.v.f) VP_CLUS.addLayer(mk);
  });
  const nota = document.getElementById('vp-prog-mapa-nota');
  const vis = VP_MARCAS.filter(m => VP_PF.fecha === 'todos' || m._vpF === VP_PF.fecha).length;
  if (nota) nota.innerHTML = '<strong>' + vis + '</strong> ' + (vis === 1 ? 'visita' : 'visitas') + ' en el mapa' +
    (VP_PF.fecha === 'todos' ? '' : ' · ' + vpDiaLargo(VP_PF.fecha)) +
    (sinUbic ? ' · <span style="color:var(--rd)">' + sinUbic + ' sin ubicación conocida</span>' : '');
  const vistos = VP_MARCAS.filter(m => VP_PF.fecha === 'todos' || m._vpF === VP_PF.fecha);
  if (vistos.length) {
    try { VP_MAP.fitBounds(L.latLngBounds(vistos.map(m => m.getLatLng())).pad(.2), { maxZoom: 13 }); } catch (e) {}
  }
  setTimeout(() => { if (VP_MAP) VP_MAP.invalidateSize(); }, 60);
}

// Revisión: por día, filas de la tabla = puntos del gráfico = pins del mapa.
window.vpProgValida = function () {
  const W = vpProgVentana(), out = [];
  const guarda = VP_PF.fecha;
  VP_PF.fecha = 'todos'; vpProgramadas();
  W.fechas.forEach(f => {
    const tabla = document.querySelectorAll('#vp-prog-tabla tbody tr[data-f="' + f + '"]').length;
    const idx = W.fechas.indexOf(f);
    const graf = VP_CHART ? VP_CHART.data.datasets.reduce((s, d) => s + d.data[idx], 0) : null;
    const mapa = VP_MARCAS.filter(m => m._vpF === f).length;
    out.push({ f: f, tabla: tabla, grafico: graf, mapa: mapa, ok: tabla === graf && graf === mapa });
  });
  VP_PF.fecha = guarda; vpProgramadas();
  return out;
};

function vpProgramadas() {
  const tab = document.getElementById('vp-prog-tabla');
  if (!tab) return;
  const W = vpProgVentana(), d0 = W.d0, d1 = W.d1, fmt = vpFmtF;
  const PR = (APP_DATA.visitas || {}).programadas || [];
  const lst = vpProgLista();

  const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  const porHoja = (x, y) => cmp(x.v.f, y.v.f) || cmp(x.v.e, y.v.e) || cmp(x.v.c, y.v.c);
  const sg = VP_PROG_ORD.asc ? 1 : -1;
  const ORD = {
    fecha: (x, y) => sg * cmp(x.v.f, y.v.f) || porHoja(x, y),
    pot: (x, y) => sg * ((x.d.pot || 0) - (y.d.pot || 0)) || porHoja(x, y),
  };
  lst.sort(ORD[VP_PROG_ORD.col] || ((x, y) => cmp(x.d.region, y.d.region) || porHoja(x, y)));

  vpBotones('vp-prog-sem', [{ k: 'todo', t: 'Próximos 15 días' }, { k: 'actual', t: 'Semana actual' }, { k: 'prox', t: 'Próxima semana' }], VP_PF.sem, 'vpProgSem');
  // Filtro de responsable (afecta tabla, gráfico y mapa)
  vpBotones('vp-prog-eje', [{ k: 'todas', t: 'Todas' }].concat(Object.keys(VX.NOM).map(e =>
    ({ k: e, t: VX.NOM[e].split(' ')[0], col: VX.COL[e] }))), VP_PF.eje, 'vpProgEje');

  const lbl = document.getElementById('vp-prog-lbl'), res = document.getElementById('vp-prog-res');
  if (lbl) lbl.innerHTML = fmt(d0) + ' al ' + fmt(d1) + ' · <strong>' + lst.length + '</strong> visitas · potencial ST <strong>' +
    vxMM(lst.reduce((t, x) => t + (x.d.pot || 0), 0)) + '</strong>';

  // Selector de día del mapa: todos los días de la ventana, con su cantidad de visitas
  const sel = document.getElementById('vp-prog-fecha');
  if (sel) {
    sel.innerHTML = '<option value="todos">Todos los días (' + lst.length + ')</option>' + W.fechas.map(f =>
      '<option value="' + f + '">' + vpDiaCorto(f) + ' (' + lst.filter(x => x.v.f === f).length + ')</option>').join('');
    sel.value = VP_PF.fecha;
  }
  const viz = document.getElementById('vp-prog-viz');
  if (viz) viz.style.display = PR.some(v => v.f >= W.base0 && v.f <= W.base1) ? '' : 'none';

  if (!lst.length) {
    if (res) res.innerHTML = '';
    tab.innerHTML = '<div style="padding:1rem;text-align:center;color:var(--mut);font-size:.65rem;line-height:1.6">No hay visitas programadas entre ' +
      fmt(d0) + ' y ' + fmt(d1) + (VP_PF.eje === 'todas' ? '' : ' para ' + VX.NOM[VP_PF.eje]) + '.<br>Se leen de la hoja VISITAS: filas con <strong>fecha posterior a la del último procesamiento</strong>' +
      (PR.length ? ' (hay ' + PR.length + ' más adelante, entre ' + fmt(PR[0].f) + ' y ' + fmt(PR[PR.length - 1].f) + ')' : '') + '.</div>';
    vpProgGrafico(lst, W); vpProgMapa(lst);
    return;
  }
  const ejes = Array.from(new Set(lst.map(x => x.v.e))), regs = Array.from(new Set(lst.map(x => x.d.region)));
  const nom = e => VX.NOM[e] || e;
  const cnt = (r, e) => lst.filter(x => (r == null || x.d.region === r) && (e == null || x.v.e === e)).length;
  const chip = (t, n, col) => '<span style="display:inline-block;margin:0 .3rem .25rem 0;padding:.2rem .55rem;border-radius:12px;font-size:.6rem;' +
    'background:var(--bg2);border-left:3px solid ' + (col || 'var(--az2)') + '">' + vxEsc(t) + ' <strong>' + n + '</strong></span>';
  if (res) res.innerHTML = regs.map(r => chip(r, cnt(r, null), '#003F7F')).join('') + '<br>' +
    regs.map(r => ejes.map(e => cnt(r, e) ? chip((r === 'Metropolitana' ? 'RM' : r) + ' · ' + nom(e).split(' ')[0], cnt(r, e), VX.COL[e]) : '').join('')).join('');
  const th = (t, al, col) => {
    const act = col && VP_PROG_ORD.col === col;
    const flecha = col ? ' <span style="font-size:.5rem;opacity:' + (act ? 1 : .55) + '">' + (act ? (VP_PROG_ORD.asc ? '▲' : '▼') : '⇅') + '</span>' : '';
    return '<th style="position:sticky;top:0;background:var(--az1);color:#fff;padding:.3rem .45rem;font-size:.54rem;text-align:' +
      (al || 'left') + ';white-space:nowrap' + (col ? ';cursor:pointer;user-select:none' : '') + '"' +
      (col ? ' onclick="vpProgOrden(&quot;' + col + '&quot;)" title="Ordenar por ' + t.toLowerCase() + '"' : '') + '>' + t + flecha + '</th>';
  };
  const td = (v, ex) => '<td style="padding:.24rem .45rem;font-size:.6rem;border-bottom:1px solid var(--brd);' + (ex || '') + '">' + v + '</td>';
  const CONTR = '<span style="color:var(--teal);font-weight:700;font-size:.55rem">CLIENTE CON CONTRATO</span>';
  let h = '<table style="width:100%;border-collapse:collapse"><thead><tr>' + th('Cliente') + th('Ejecutivo') + th('Región') +
    th('Comuna') + th('Fecha', 'left', 'fecha') + th('Actividad') + th('Grupo', 'center') + th('Potencial ST', 'right', 'pot') + '</tr></thead><tbody>';
  lst.forEach(x => {
    const g = x.d.g, activa = VP_PF.fecha === x.v.f;
    // Clic en una fila: el mapa muestra sólo las visitas de ese día (otro clic en el mismo día vuelve a todos).
    h += '<tr data-f="' + x.v.f + '" onclick="vpProgFecha(\'' + x.v.f + '\')" title="Clic para ver en el mapa las visitas del ' + fmt(x.v.f) + '" ' +
      'style="cursor:pointer;' + (activa ? 'background:rgba(255,192,0,.22)' : '') + '">' +
      td('<strong>' + vxEsc(x.v.c) + '</strong>') +
      td('<span style="color:' + (VX.COL[x.v.e] || 'inherit') + ';font-weight:600">' + vxEsc(nom(x.v.e)) + '</span>') +
      td(vxEsc(x.d.region)) + td(vxEsc(x.d.com || '—')) + td(fmt(x.v.f), 'white-space:nowrap' + (activa ? ';font-weight:700' : '')) +
      td(vxEsc(x.v.t || x.v.a || '—')) +
      td(x.d.contrato ? CONTR : g ? '<span style="color:' + (VP_GCOL[g] || 'inherit') + ';font-weight:700">G' + g + '</span>' : '<span style="color:var(--mut)">—</span>', 'text-align:center;white-space:nowrap') +
      td(x.d.contrato ? CONTR : x.d.pot == null ? '<span style="color:var(--mut)">—</span>' : vxMM(x.d.pot), 'text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap') + '</tr>';
  });
  tab.innerHTML = h + '</tbody></table>';
  vpProgGrafico(lst, W);
  vpProgMapa(lst);
}

// ── Cobertura por grupo y región ──
function vpGrupos(A) {
  const box = document.getElementById('vp-grp-tabla');
  if (!box) return;
  const SEP = 'border-right:1px solid var(--brd)';
  const th = (t, al) => '<th style="position:sticky;top:0;background:var(--az1);color:#fff;padding:.3rem .45rem;font-size:.54rem;' +
    'text-align:' + al + ';white-space:nowrap;border-right:1px solid rgba(255,255,255,.18)">' + t + '</th>';
  const td = (v, extra) => '<td style="padding:.24rem .45rem;text-align:right;font-size:.6rem;font-variant-numeric:tabular-nums;' +
    (extra || '') + SEP + '">' + v + '</td>';
  // Clic en una fila: se abre debajo la lista de sus clientes visitados.
  const fila = (lbl, ds, col, fuerte, k) => {
    const n = ds.length, vis = ds.filter(d => d.v > 0), v = vis.reduce((s, d) => s + d.v, 0);
    const pot = ds.reduce((s, d) => s + (d.u.pot || 0), 0), pv = vis.reduce((s, d) => s + (d.u.pot || 0), 0);
    const pc = n ? vis.length / n * 100 : 0;
    const ab = !!VP.abG[k];
    const det = ab ? vpDetalle(vis.map(d => ({ n: d.u.n, sub: (d.u.com || '') + (k.indexOf('|') < 0 ? ' · ' + (d.u.r === 'Metropolitana' ? 'RM' : d.u.r) : ''),
      v: d.v, eje: d.eje, ult: d.ult, pot: d.u.pot || 0 })), 9, col,
      (n - vis.length) + ' de ' + n + ' clientes sin visita en el período') : '';
    return '<tr onclick="vpAbreG(\'' + k + '\')" title="Clic para ' + (ab ? 'cerrar' : 'ver') + ' los clientes visitados" style="cursor:pointer;' +
      (fuerte ? 'background:var(--bg2);font-weight:700;' : '') + 'border-left:3px solid ' + col + '">' +
      '<td style="padding:.24rem .45rem;font-size:.6rem;white-space:nowrap;' + (fuerte ? 'font-weight:800;color:' + col + ';' : '') + SEP + '">' +
      '<span style="display:inline-block;width:.7rem;font-size:.5rem;color:var(--mut)">' + (ab ? '▾' : '▸') + '</span>' + lbl + '</td>' +
      td(n) + td(vis.length, 'font-weight:700;color:' + col + ';') +
      '<td style="padding:.24rem .45rem;min-width:120px;' + SEP + '"><div style="display:flex;align-items:center;gap:.35rem">' +
        '<div style="flex:1;height:6px;background:var(--gy);border-radius:3px;overflow:hidden"><div style="height:100%;width:' +
        pc + '%;background:' + col + '"></div></div><span style="font-size:.58rem;font-weight:700;min-width:2.3rem;text-align:right">' +
        pc.toFixed(0) + '%</span></div></td>' +
      td(v || '—') + td(vis.length ? vxN1(v / vis.length) : '—', 'color:var(--mut);') +
      td(pot ? vxMM(pot) : '—', 'color:var(--mut);') + td(pv ? vxMM(pv) : '—', 'color:var(--am);font-weight:700;') +
      td(pot ? (pv / pot * 100).toFixed(0) + '%' : '—') + '</tr>' + det;
  };
  let filas = '';
  [1, 2, 3].forEach(g => {
    const dg = A.cli.filter(d => d.u.g === g);
    if (!dg.length) return;
    filas += fila(VP_GNOM[g], dg, VP_GCOL[g], true, String(g));
    A.REGS.forEach(r => {
      const dr = dg.filter(d => d.u.r === r);
      if (dr.length) filas += fila('&nbsp;&nbsp;' + (r === 'Metropolitana' ? 'Región Metropolitana' : 'Región de ' + r), dr, VP_GCOL[g], false, g + '|' + r);
    });
  });
  box.innerHTML = '<table style="width:100%;border-collapse:collapse;min-width:760px"><thead><tr>' +
    th('GRUPO / REGIÓN', 'left') + th('CLIENTES', 'right') + th('VISITADOS', 'right') + th('COBERTURA', 'left') +
    th('VISITAS', 'right') + th('VIS./VISITADO', 'right') + th('POT. ST', 'right') + th('POT. VISITADO', 'right') +
    th('% POT.', 'right') + '</tr></thead><tbody>' + filas + '</tbody><tfoot>' +
    fila('TOTAL', A.cli, 'var(--az3)', true, 'T').replace('style="cursor:pointer;', 'style="cursor:pointer;border-top:2px solid var(--az3);') +
    '</tfoot></table>';
}

// ── Cobertura por ejecutivo responsable ──
// No usa el filtro de ejecutivo: la tabla ya está partida por ejecutivo y lo
// que muestra es justamente quién visitó la cartera de quién.
function vpResponsables(A0) {
  const box = document.getElementById('vp-eje-tabla');
  if (!box) return;
  const P = vpPlan();
  const guard = VP.f.eje; VP.f.eje = 'todos';
  const A = guard === 'todos' ? A0 : vpAgg();
  VP.f.eje = guard;
  const SEP = 'border-right:1px solid var(--brd)';
  const ejes = P.ejecutivos || [];
  const filas = ejes.map(e => {
    const ed = vpEjeDet(e);
    const suyos = A.cli.filter(d => d.u.resp === e);
    const porEl = suyos.filter(d => (d.eje[ed] || 0) > 0).length;
    const soloOtro = suyos.filter(d => d.v > 0 && !(d.eje[ed] > 0)).length;
    const sin = suyos.filter(d => !d.v).length;
    const vPropia = suyos.reduce((s, d) => s + (d.eje[ed] || 0), 0);
    const vAjena = A.cli.filter(d => d.u.resp !== e).reduce((s, d) => s + (d.eje[ed] || 0), 0);
    const potSin = suyos.filter(d => !d.v).reduce((s, d) => s + (d.u.pot || 0), 0);
    return { e: e, col: VX.COL[ed] || '#003F7F', n: suyos.length, porEl: porEl, soloOtro: soloOtro, sin: sin,
             vPropia: vPropia, vAjena: vAjena, potSin: potSin };
  });
  const th = t => '<th style="background:var(--az1);color:#fff;padding:.3rem .5rem;font-size:.55rem;text-align:right;' +
    'border-right:1px solid rgba(255,255,255,.18)">' + t + '</th>';
  const fila = (lbl, fn, ayuda) => '<tr><td style="padding:.24rem .5rem;font-size:.6rem;color:var(--mut);' + SEP + '"' +
    (ayuda ? ' title="' + vxEsc(ayuda) + '"' : '') + '>' + lbl + '</td>' + filas.map(r =>
      '<td style="padding:.24rem .5rem;text-align:right;font-size:.63rem;font-weight:700;font-variant-numeric:tabular-nums;' + SEP + '">' +
      fn(r) + '</td>').join('') + '</tr>';
  const pct = (a, b) => b ? ' · ' + Math.round(a / b * 100) + '%' : '';
  box.innerHTML = '<table style="width:100%;border-collapse:collapse"><thead><tr>' +
    '<th style="background:var(--az1);color:#fff;padding:.3rem .5rem;font-size:.55rem;text-align:left;' + SEP + '">SU CARTERA EN EL PLAN</th>' +
    filas.map(r => th(vxEsc(r.e).toUpperCase())).join('') + '</tr></thead><tbody>' +
    fila('Clientes asignados', r => '<span style="color:' + r.col + '">' + r.n + '</span>', 'Por comuna, según la hoja Plan RM') +
    fila('Visitados por él/ella', r => r.porEl + pct(r.porEl, r.n)) +
    fila('Visitados sólo por el otro', r => r.soloOtro + pct(r.soloOtro, r.n), 'Clientes de su cartera que en el período visitó únicamente el otro ejecutivo') +
    fila('Sin ninguna visita', r => '<span style="color:var(--rd)">' + r.sin + pct(r.sin, r.n) + '</span>') +
    fila('Potencial ST sin visitar', r => '<span style="color:var(--am)">' + vxMM(r.potSin) + '</span>') +
    fila('Visitas a su cartera', r => r.vPropia) +
    fila('Visitas a la cartera del otro', r => r.vAjena, 'Visitas a clientes del plan que por comuna le tocan al otro ejecutivo') +
    '</tbody></table>';
}

// ── Evolución mensual ──
function vpEvolucion(A) {
  const ctx = document.getElementById('cVpEvo');
  if (!ctx || typeof safeChart !== 'function') return;
  if (VP.chEvo) VP.chEvo.destroy();
  const meses = MESES_ABR.slice(0, MES_CORTE);
  const det = APP_DATA.visitas.det;
  const ds = det.ejecutivos.filter(e => A.mesEje[e].some(x => x > 0)).map(e => ({
    label: (VX.NOM[e] || e) + ' ' + ANO_ACTUAL, data: A.mesEje[e].slice(0, MES_CORTE),
    backgroundColor: VX.COL[e], borderRadius: 4, stack: 'a', order: 2 }));
  ds.push({ label: 'Total ' + (ANO_ACTUAL - 1), data: A.mesAnt.slice(0, MES_CORTE), type: 'line', borderColor: '#8A93AB',
    backgroundColor: 'rgba(138,147,171,.12)', borderDash: [5, 4], pointRadius: 3, borderWidth: 2, tension: .3, order: 1 });
  VP.chEvo = safeChart(ctx.getContext('2d'), {
    type: 'bar', data: { labels: meses, datasets: ds },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 9 } } },
        tooltip: { mode: 'index', callbacks: { label: c => ' ' + c.dataset.label + ': ' + c.parsed.y + ' visitas' } } },
      scales: { x: { stacked: true, grid: { display: false } },
        y: { stacked: true, beginAtZero: true, grid: { color: '#E2E6F0' }, ticks: { stepSize: 1 } } } },
  });
  const lbl = document.getElementById('vp-evo-lbl');
  const vr = A.totAnt ? (A.totAct - A.totAnt) / A.totAnt * 100 : null;
  if (lbl) lbl.textContent = A.totAct + ' visitas en ' + ANO_ACTUAL + ' vs ' + A.totAnt + ' en ' + (ANO_ACTUAL - 1) +
    ' (Ene–' + MES_CORTE_NOMBRE + ')' + (vr == null ? '' : ' · ' + (vr >= 0 ? '+' : '') + vr.toFixed(0) + '%');
}

// ── Tabla de clientes del plan ──
function vpTabla(A) {
  const box = document.getElementById('vp-cli-tabla');
  if (!box) return;
  const P = vpPlan();
  vpBotones('vp-f-est', [{ k: 'todos', t: 'Todos' }, { k: 'si', t: 'Visitados' }, { k: 'no', t: 'Sin visita' }],
    VP.f.est, 'vpSetEst');
  const q = vxNorm(VP.f.q);
  const lista = A.cli.filter(d => (VP.f.est === 'todos' || (VP.f.est === 'si' ? d.v > 0 : !d.v)) &&
    (!q || vxNorm(d.u.n + ' ' + (d.u.com || '')).indexOf(q) >= 0));
  const val = d => VP.sort === 'n' ? d.u.n : VP.sort === 'v' ? d.v : VP.sort === 'pot' ? (d.u.pot || 0)
    : VP.sort === 'cam' ? (d.u.cam || 0) : VP.sort === 'ult' ? (d.ult || 0) : d.u.g * 1e4 + (d.u.rk || 0);
  lista.sort((a, b) => {
    const x = val(a), y = val(b);
    const c = typeof x === 'string' ? x.localeCompare(y, 'es') : x - y;
    return (VP.asc ? c : -c) || a.u.g - b.u.g || (a.u.rk || 0) - (b.u.rk || 0);
  });
  const ejes = P.ejecutivos || [];
  const SEP = 'border-right:1px solid var(--brd)';
  const th = (t, col, al) => '<th' + (col ? ' onclick="vpSort(\'' + col + '\')"' : '') + ' style="position:sticky;top:0;z-index:2;' +
    'background:var(--az1);color:#fff;padding:.3rem .45rem;font-size:.54rem;text-align:' + al + ';white-space:nowrap;' +
    (col ? 'cursor:pointer;' : '') + 'border-right:1px solid rgba(255,255,255,.18)">' + t +
    (col && VP.sort === col ? (VP.asc ? ' ▲' : ' ▼') : '') + '</th>';
  const td = (v, extra) => '<td style="padding:.24rem .45rem;font-size:.6rem;' + (extra || '') + SEP + '">' + v + '</td>';
  const num = (v, extra) => td(v, 'text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;' + (extra || ''));
  const mesTxt = idx => { if (!idx) return '—'; const a = Math.floor((idx - 1) / 12), m = (idx - 1) % 12;
    return MESES_ABR[m] + " '" + String(a).slice(2); };
  const fCorta = iso => iso ? iso.split('-').reverse().slice(0, 2).join('/') : '—';
  const filas = lista.map((d, i) => {
    const u = d.u, col = VP_GCOL[u.g];
    const ed = vpEjeDet(u.resp);
    const otro = d.v > 0 && !(d.eje[ed] > 0);
    return '<tr style="background:' + (i % 2 ? 'var(--bg)' : 'var(--bg2)') + ';border-left:3px solid ' + col + '">' +
      td('<span style="color:#fff;background:' + col + ';border-radius:3px;padding:.02rem .3rem;font-weight:700;font-size:.55rem">G' +
        u.g + '</span> <span style="color:var(--mut);font-size:.55rem">#' + u.rk + '</span>', 'white-space:nowrap;') +
      td('<div style="font-weight:700;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' +
        vxEsc(u.n) + '">' + vxEsc(u.n) + '</div><div style="font-size:.53rem;color:var(--mut)">' +
        vxEsc(u.com || 'comuna sin dato') + ' · ' + (u.r === 'Metropolitana' ? 'RM' : vxEsc(u.r)) + '</div>') +
      td('<span style="font-weight:700;color:' + (VX.COL[ed] || 'var(--txt)') + '">' + vxEsc(String(u.resp || '').split(' ')[0]) + '</span>', 'white-space:nowrap;') +
      num(u.pot ? vxMM(u.pot) : '—', 'color:var(--am);') +
      num(u.camF === 'Sin internación' ? '—' : vxN0(u.cam) + (u.camF === 'Estimado' ? '*' : ''), 'color:var(--mut);') +
      num(d.v ? '<strong>' + d.v + '</strong>' : '<span style="color:var(--rd)">0</span>') +
      ejes.map(e => num(d.eje[vpEjeDet(e)] || '—', 'color:' + (VX.COL[vpEjeDet(e)] || 'var(--txt)') + ';')).join('') +
      num(mesTxt(d.ult), 'color:var(--mut);') +
      num(d.v25 + ' → ' + d.v26, 'color:var(--mut);font-size:.56rem;') +
      num(u.g === 1 ? '<span style="color:' + col + '">cartera propia</span>' : fCorta(u.v1), 'color:var(--mut);') +
      td(otro ? '<span style="color:var(--or);font-size:.55rem;font-weight:700">lo visitó el otro</span>' : '', 'white-space:nowrap;') +
      '</tr>';
  }).join('');
  const nCol = 10 + ejes.length;
  box.innerHTML = '<table style="width:100%;border-collapse:collapse;min-width:1100px"><thead><tr>' +
    th('GRUPO', 'g', 'left') + th('CLIENTE', 'n', 'left') + th('RESPONSABLE', '', 'left') + th('POT. ST', 'pot', 'right') +
    th('CAMAS', 'cam', 'right') + th('VISITAS', 'v', 'right') +
    ejes.map(e => th(vxEsc(String(e).split(' ')[0]).toUpperCase(), '', 'right')).join('') +
    th('ÚLTIMA', 'ult', 'right') + th((ANO_ACTUAL - 1) + ' → ' + ANO_ACTUAL, '', 'right') + th('1ª EN AGENDA', '', 'right') + th('', '', 'left') +
    '</tr></thead><tbody>' + (filas || '<tr><td colspan="' + nCol + '" style="padding:1rem;text-align:center;color:var(--mut);' +
    'font-style:italic">Sin clientes para los filtros elegidos</td></tr>') + '</tbody></table>';
  const lbl = document.getElementById('vp-cli-lbl');
  if (lbl) lbl.textContent = lista.length + ' clientes · ' + lista.filter(d => d.v > 0).length + ' visitados';
}

// ── A dónde van las visitas ──
// Todas las visitas del período —no sólo las del plan— repartidas por destino y
// por tipo de actividad. Explica por qué la cobertura del plan es la que es.
// Respeta el período y el ejecutivo; no la región ni el grupo, que son
// atributos de los clientes del plan y no aplican al resto.
function vpDestinos() {
  const box = document.getElementById('vp-dest-tabla');
  if (!box) return;
  vpCruce();
  const det = APP_DATA.visitas.det;
  const CATS = [
    ['g1', VP_GNOM[1], VP_GCOL[1], true], ['g2', VP_GNOM[2], VP_GCOL[2], true], ['g3', VP_GNOM[3], VP_GCOL[3], true],
    ['contrato', 'RM y Valparaíso · con contrato Activado (fuera del plan)', '#0A7D74'],
    ['sinpot', 'RM y Valparaíso · sin Potencial ST (no están en el plan)', '#6B7BA8'],
    ['otras', 'Otras regiones', '#8A93AB'],
  ];
  const agg = {};
  CATS.forEach(c => { agg[c[0]] = { cli: new Set(), v: 0, tipo: {}, eje: {}, top: {}, cEje: {}, ult: {} }; });
  det.filas.forEach(f => {
    const eje = det.ejecutivos[f[0]], ano = f[3], mes = f[4], n = f[5];
    if (VP.f.eje !== 'todos' && eje !== VP.f.eje) return;
    if (!vpEnPeriodo(ano, mes, f[6])) return;
    const a = agg[VP.destino[f[1]]];
    const t = det.tipos[f[2]];
    a.cli.add(f[1]); a.v += n;
    a.tipo[t] = (a.tipo[t] || 0) + n;
    a.eje[eje] = (a.eje[eje] || 0) + n;
    a.top[f[1]] = (a.top[f[1]] || 0) + n;
    const ce = a.cEje[f[1]] || (a.cEje[f[1]] = {});
    ce[eje] = (ce[eje] || 0) + n;
    if (!(a.ult[f[1]] >= ano * 12 + mes)) a.ult[f[1]] = ano * 12 + mes;
  });
  const base = vxBase();
  const reg = i => { const r = VP_REG[vxNorm(det.clientes[i])] || (base[i] && base[i].region) || ''; return r === 'Metropolitana' ? 'RM' : r; };
  const tot = CATS.reduce((s, c) => s + agg[c[0]].v, 0);
  const nCli = CATS.reduce((s, c) => s + agg[c[0]].cli.size, 0);
  const SEP = 'border-right:1px solid var(--brd)';
  const th = (t, al) => '<th style="position:sticky;top:0;background:var(--az1);color:#fff;padding:.3rem .45rem;font-size:.54rem;' +
    'text-align:' + al + ';white-space:nowrap;border-right:1px solid rgba(255,255,255,.18)">' + t + '</th>';
  const td = (v, extra) => '<td style="padding:.24rem .45rem;text-align:right;font-size:.6rem;font-variant-numeric:tabular-nums;' +
    (extra || '') + SEP + '">' + v + '</td>';
  const nCol = 5 + det.tipos.length + det.ejecutivos.length;
  // Clic en una fila (menos el total): se abre debajo la lista de sus clientes.
  const fila = (lbl, a, col, estilo, k) => {
    const top = Object.keys(a.top).sort((x, y) => a.top[y] - a.top[x]).slice(0, 3)
      .map(i => vxEsc(det.clientes[i]) + ' (' + a.top[i] + ')').join(' · ');
    const ab = k && !!VP.abD[k];
    const dt = ab ? vpDetalle(Object.keys(a.top).map(i => ({ n: det.clientes[i], sub: reg(i), v: a.top[i], eje: a.cEje[i], ult: a.ult[i] })),
      nCol, col) : '';
    return '<tr style="border-left:3px solid ' + col + ';' + (estilo || '') + (k ? 'cursor:pointer;' : '') + '"' +
      (k ? ' onclick="vpAbreD(\'' + k + '\')" title="Clic para ' + (ab ? 'cerrar' : 'ver') + ' los clientes visitados"' : '') + '>' +
      '<td style="padding:.24rem .45rem;font-size:.6rem;white-space:nowrap;' + SEP + '">' +
      (k ? '<span style="display:inline-block;width:.7rem;font-size:.5rem;color:var(--mut)">' + (ab ? '▾' : '▸') + '</span>' : '') + lbl + '</td>' +
      td(a.cli.size) + td('<strong>' + a.v + '</strong>') +
      '<td style="padding:.24rem .45rem;min-width:110px;' + SEP + '"><div style="display:flex;align-items:center;gap:.35rem">' +
        '<div style="flex:1;height:6px;background:var(--gy);border-radius:3px;overflow:hidden"><div style="height:100%;width:' +
        // El largo es el mismo % que se lee al lado, sobre el total de visitas:
        // medido contra el mayor destino, el TOTAL pasaba del 100% y al exportar
        // (donde nada recorta) se salía del riel y tapaba la cifra.
        (tot ? Math.min(100, a.v / tot * 100) : 0) + '%;background:' + col + '"></div></div><span style="font-size:.58rem;font-weight:700;min-width:2.3rem;' +
        'text-align:right">' + (tot ? (a.v / tot * 100).toFixed(0) : 0) + '%</span></div></td>' +
      det.tipos.map(t => td(a.tipo[t] || '—', 'color:var(--mut);')).join('') +
      det.ejecutivos.map(e => td(a.eje[e] || '—', 'color:' + (VX.COL[e] || 'var(--txt)') + ';')).join('') +
      '<td style="padding:.24rem .45rem;font-size:.55rem;color:var(--mut);max-width:360px;overflow:hidden;text-overflow:ellipsis;' +
        'white-space:nowrap" title="' + top.replace(/"/g, '&quot;') + '">' + (top || '—') + '</td></tr>' + dt;
  };
  const suma = keys => {
    const r = { cli: new Set(), v: 0, tipo: {}, eje: {}, top: {}, cEje: {}, ult: {} };
    keys.forEach(k => { const a = agg[k]; a.cli.forEach(i => r.cli.add(i)); r.v += a.v;
      Object.keys(a.tipo).forEach(t => { r.tipo[t] = (r.tipo[t] || 0) + a.tipo[t]; });
      Object.keys(a.eje).forEach(e => { r.eje[e] = (r.eje[e] || 0) + a.eje[e]; });
      Object.keys(a.top).forEach(i => { r.top[i] = (r.top[i] || 0) + a.top[i];
        r.cEje[i] = Object.assign({}, a.cEje[i]); r.ult[i] = a.ult[i]; }); });
    return r;
  };
  let filas = fila('<strong>Clientes del plan</strong>', suma(['g1', 'g2', 'g3']), 'var(--az3)', 'background:var(--bg2);font-weight:700;', 'plan');
  CATS.forEach(c => {
    filas += fila((c[3] ? '&nbsp;&nbsp;' : '') + c[1], agg[c[0]], c[2], '', c[0]);
  });
  const total = suma(CATS.map(c => c[0]));
  box.innerHTML = '<table style="width:100%;border-collapse:collapse;min-width:1100px"><thead><tr>' +
    th('DESTINO DE LAS VISITAS', 'left') + th('CLIENTES', 'right') + th('VISITAS', 'right') + th('% VISITAS', 'left') +
    det.tipos.map(t => th(vxEsc(t).toUpperCase(), 'right')).join('') +
    det.ejecutivos.map(e => th(vxEsc((VX.NOM[e] || e).split(' ')[0]).toUpperCase(), 'right')).join('') +
    th('CLIENTES CON MÁS VISITAS', 'left') + '</tr></thead><tbody>' + filas + '</tbody><tfoot>' +
    fila('<strong>TOTAL</strong>', total, 'var(--az3)', 'border-top:2px solid var(--az3);font-weight:700;') + '</tfoot></table>';
  const lbl = document.getElementById('vp-dest-lbl');
  if (lbl) lbl.textContent = vxN0(tot) + ' visitas a ' + nCli + ' clientes · ' + vpPerTxt() +
    (VP.f.eje === 'todos' ? '' : ' · ' + (VX.NOM[VP.f.eje] || VP.f.eje));
}

// ── Período: año a la fecha, histórico o un rango de fechas ──
// El rango usa el día de cada fila de VISITAS (f[6]); las filas sin fecha
// (día 0) sólo cuentan en los períodos por año.
function vpEnPeriodo(ano, mes, dia) {
  if (VP.f.per === 'todo') return true;
  if (VP.f.per === 'rango') {
    if (!dia) return false;
    const iso = ano + '-' + String(mes).padStart(2, '0') + '-' + String(dia).padStart(2, '0');
    return iso >= VP.f.d0 && iso <= VP.f.d1;
  }
  return ano === +VP.f.per && mes <= MES_CORTE;
}
function vpPerTxt() {
  if (VP.f.per === 'todo') return 'todo el histórico';
  if (VP.f.per === 'rango') return vpFmtF(VP.f.d0) + ' al ' + vpFmtF(VP.f.d1);
  return 'Ene–' + MES_CORTE_NOMBRE + ' ' + VP.f.per;
}
function vpRangoIni() {
  if (VP.f.d0) return;
  const P = vpPlan() || {};
  VP.f.d1 = APP_DATA.hoy || (ANO_ACTUAL + '-12-31');
  VP.f.d0 = (P.inicio && P.inicio <= VP.f.d1) ? P.inicio : ANO_ACTUAL + '-01-01';
}
function vpRango() {
  const a = document.getElementById('vp-f-d0'), b = document.getElementById('vp-f-d1');
  if (!a || !b || !a.value || !b.value) return;
  VP.f.d0 = a.value < b.value ? a.value : b.value;
  VP.f.d1 = a.value < b.value ? b.value : a.value;
  VP.f.per = 'rango';
  vpRender();
}
function vpPintaRango() {
  vpRangoIni();
  const a = document.getElementById('vp-f-d0'), b = document.getElementById('vp-f-d1');
  const box = document.getElementById('vp-f-rango');
  if (!a || !b) return;
  a.value = VP.f.d0; b.value = VP.f.d1;
  a.min = b.min = (ANO_ACTUAL - 1) + '-01-01';
  a.max = b.max = APP_DATA.hoy || '';
  if (box) box.style.opacity = VP.f.per === 'rango' ? 1 : .6;
}

function vpRender() {
  const P = vpPlan(), sec = document.getElementById('vp-sec');
  if (!P || !((APP_DATA.visitas || {}).det || {}).filas) { if (sec) sec.style.display = 'none'; return; }
  vpRangoIni();
  const A = vpAgg();
  vpPintaRango();
  vpPintaFiltros(A);
  vpKpis(A);
  vpGrupos(A);
  vpResponsables(A);
  vpEvolucion(A);
  vpTabla(A);
  vpDestinos();
}

// ═══════════════════════════════════════════════════════════════
// SEGUIMIENTO SEMANAL · VISITAS REALIZADAS Y PROGRAMADAS
//
// Una fila por visita de la hoja VISITAS (APP_DATA.visitas.realizadas y
// .programadas) con lo que el panel sabe del cliente: equipos ST, contrato
// (DATA), potencial ST, parque ya capturado y facturación del año (Cartera
// ST). Es la tabla que se armaba a mano para el comité de cada semana.
// ═══════════════════════════════════════════════════════════════
const VS = { vista: 'real', sem: { real: 0, prog: null }, eje: 'todas', idx: null, memo: {} };
const VS_MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const VS_DSEM = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
const VS_DSEM_L = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'];
const vsIso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const vsDia = iso => +iso.slice(8) + '-' + VS_MES[+iso.slice(5, 7) - 1];          // 19-oct
const vsDiaA = iso => vsDia(iso) + '-' + iso.slice(2, 4);                           // 19-oct-26
const vsM1 = v => ((v || 0) / 1e6).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const vsHoy = () => APP_DATA.hoy || vsIso(new Date());
// Comentarios que cuentan un reclamo o un cliente molesto: llevan ⚠ y van a las alertas.
const VS_RECLAMO = /molest|reclam|insatisf|descontent|decepci|disconform|mal servicio|malas experiencias|devolver el equipo/i;
// Temas de cobranza (factura rechazada, pago pendiente): no son molestia, van en su propia alerta con $.
const VS_COBRO = /factura\w*\s+rechazad|rechaz\w*\s+(de\s+)?(la\s+|una\s+)?factura|destrabar el pago|pago pendiente|pagos? atrasad|no han pagado|orden(es)? de compra pendiente/i;
const VS_SIGLAS = new Set(['UC', 'PDI', 'ACHS', 'HUAP', 'UDD', 'FACH', 'ISM', 'II', 'III', 'IV', 'CESFAM', 'SS', 'RM', 'UST', 'DIPRECA', 'CRS', 'SAR', 'SAPU']);
const VS_MIN = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en', 'al']);

// «CLINICA LAS CONDES S.A.» → «Clinica Las Condes S.A.». Los nombres que ya
// vienen con mayúsculas y minúsculas quedan como los escribió el ejecutivo.
function vsNombre(n) {
  n = String(n || '').trim();
  if (n !== n.toUpperCase()) return n;
  const ws = n.toLowerCase().split(/\s+/);
  return ws.map((w, i) => {
    const letras = w.toUpperCase().replace(/[^A-ZÑÁÉÍÓÚ]/g, '');
    if (VS_SIGLAS.has(letras) || /^([a-zñ]\.)+[a-zñ]?\.?$/.test(w)) return w.toUpperCase();
    if (letras === 'SPA') return w.replace(/spa/, 'SpA');
    // «de», «y»… van en minúscula; «la», «los», «el» sólo después de «de» o «del»
    // («Universidad de los Andes», pero «Clínica Las Condes» y «Hospital El Pino»).
    if (i > 0 && VS_MIN.has(w) && (!/^(la|las|los|el)$/.test(w) || /^(de|del)$/.test(ws[i - 1]))) return w;
    return w.replace(/(^|[-(/.])([a-zñáéíóú])/g, (m, a, b) => a + b.toUpperCase());
  }).join(' ');
}

// Semana n contada desde la de la fecha de corte (0 = esa semana), de lunes a domingo.
function vsSemana(n) {
  const lun = new Date(vsHoy() + 'T12:00:00');
  lun.setDate(lun.getDate() - ((lun.getDay() + 6) % 7) + 7 * n);
  const vie = new Date(lun), dom = new Date(lun);
  vie.setDate(vie.getDate() + 4); dom.setDate(dom.getDate() + 6);
  return { d0: vsIso(lun), d1: vsIso(dom), vie: vsIso(vie), n: n };
}
// Semana de partida de cada tabla. Las programadas arrancan en la semana en
// curso si todavía le quedan visitas por delante (los datos llegaron a
// comienzo de semana) y si no, en la siguiente (llegaron el viernes).
function vsBase(tipo) {
  if (tipo === 'real') return 0;
  const hoy = vsHoy(), w = vsSemana(0);
  return ((APP_DATA.visitas || {}).programadas || []).some(v => v.f > hoy && v.f <= w.d1) ? 0 : 1;
}
function vsSemTxt(w) {   // «19–23 oct 2026», de lunes a viernes
  const ma = VS_MES[+w.d0.slice(5, 7) - 1], mb = VS_MES[+w.vie.slice(5, 7) - 1];
  return +w.d0.slice(8) + (ma === mb ? '' : ' ' + ma) + '–' + +w.vie.slice(8) + ' ' + mb + ' ' + w.vie.slice(0, 4);
}
function vsTitulo(tipo) {
  return (tipo === 'real' ? 'Visitas realizadas' : 'Visitas programadas') + ' · semana ' + vsSemTxt(vsSemana(VS.sem[tipo]));
}

// ── Cruce con Cartera ST, contratos y clientes perdidos ──
// A diferencia de vxIndice, un mismo cliente puede entrar con varios nombres
// (sus alias en Cartera ST) sin quedar ambiguo, y una búsqueda de contratos
// devuelve todos los del cliente.
function vsIdx() {
  if (VS.idx) return VS.idx;
  vpProgDatosCliente('—');   // arma VP_PROG_IDX: plan, Base Instalada y Mapa Clientes
  const mk = () => ({ ex: {}, cl: {} });
  const pon = (ix, nombre, o) => {
    if (!nombre) return;
    const k = vxNorm(nombre), c = vxClave(nombre);
    (ix.ex[k] || (ix.ex[k] = new Set())).add(o);
    (ix.cl[c] || (ix.cl[c] = new Set())).add(o);
  };
  const car = mk(), ctr = mk(), perd = mk();
  (((APP_DATA.cartera_st || {}).clientes) || []).forEach(c => {
    if (c.sin_nombre) return;
    pon(car, c.n, c); (c.alias || []).forEach(a => pon(car, a, c));
  });
  (typeof DATA !== 'undefined' && Array.isArray(DATA) ? DATA : []).concat(APP_DATA.contratos_vencidos || [])
    .forEach(k => pon(ctr, k.cliente, k));
  (typeof PERDIDOS_VG !== 'undefined' && Array.isArray(PERDIDOS_VG) ? PERDIDOS_VG : []).forEach(p => pon(perd, p.cliente, p));
  VS.idx = { car: car, ctr: ctr, perd: perd, vis: vxIndice(vxBase(), b => b.n) };
  return VS.idx;
}
function vsUno(ix, nombre) {
  const e = ix.ex[vxNorm(nombre)];
  if (e && e.size === 1) return e.values().next().value;
  const c = ix.cl[vxAlias(nombre)];
  return c && c.size === 1 ? c.values().next().value : null;
}
function vsTodos(ix, nombre) {
  const e = ix.ex[vxNorm(nombre)] || ix.cl[vxAlias(nombre)];
  return e ? Array.from(e) : [];
}

// Clientes de VISITAS que Cartera ST escribe de otra forma (revisados a mano, 28-10-2026).
// Las visitas a la Universidad del Desarrollo registradas hasta ahora son a la sede Concepción.
const VS_ALIAS = {
  'HOSPITAL DE URGENCIA ASISTENCIA PUBLICA DR. ALEJANDRO DEL RIO': 'POSTA CENTRAL',
  'CENTRAL ODONTOLOGICA II ZONA NAVAL': 'CENTRAL ODONTOLGICA II ZONA NAVAL TALCAHUANO',
  'UNIVERSIDAD DEL DESARROLLO': 'UNIVERSIDAD DEL DESARROLLO CONCEPCION',
  'UNIVERSIDAD DE CONCEPCION- EDUCACION SUPERIOR': 'UNIVERSIDAD DE CONCEPCION',
  'HOSPITAL DE NINOS ROBERTO DEL RIO': 'HOSPITAL ROBERTO DEL RIO',
  'BRADFORD HILL SPA': 'CLÍNICA BRADFORD HILL',
  'HOSPITAL CLINICO METROPOLITANO LA FLORIDA DOCTORA ELOISA DIAZ': 'HOSPITAL DE LA FLORIDA',
  'CORPORACION MUNICIPAL DESARROLLO CERRO NAVIA': 'CESFAM CERRO NAVIA',
};

const VS_LIN = [['esterilizacion', 'Est'], ['dental', 'Dent'], ['endoscopia', 'Endo'], ['incardia', 'Incardia'],
  ['mmq_reas', 'MMQ/REAS'], ['mobiliario', 'Mob.'], ['otros', 'Otros']];

function vsCliente(nombre) {
  if (VS.memo[nombre]) return VS.memo[nombre];
  const ix = vsIdx();
  const alias = VS_ALIAS[vxNorm(nombre)] || VP_ALIAS[vxNorm(nombre)];
  const c = vsUno(ix.car, nombre) || (alias ? vsUno(ix.car, alias) : null);
  const pd = vpProgDatosCliente(nombre);
  const nombres = [nombre, alias].concat(c ? [c.n].concat(c.alias || []) : []).filter(Boolean);
  const cts = [];
  nombres.forEach(n => vsTodos(ix.ctr, n).forEach(k => { if (cts.indexOf(k) < 0) cts.push(k); }));
  // Contrato que se muestra: el vigente que vence antes (comerciales primero);
  // si no hay vigentes, el último vencido. Los demás van como «+ #n».
  const vig = cts.filter(k => k.dias_vence >= 0)
    .sort((a, b) => (a.tipo === 'Garantia') - (b.tipo === 'Garantia') || a.dias_vence - b.dias_vence);
  const ven = cts.filter(k => k.dias_vence < 0).sort((a, b) => b.dias_vence - a.dias_vence);
  const pri = vig[0] || ven[0] || null;
  // Perdido: estuvo bajo contrato y hoy no tiene ninguno (si tiene uno vencido, se muestra ese).
  let perdido = null;
  if (!cts.length) nombres.some(n => !!(perdido = vsUno(ix.perd, n)));
  // Equipos: Cartera ST; si el cliente no está ahí, Base Instalada.
  let eq = c ? c.eq : null;
  if (!eq) {
    const b = vxBuscar(VP_PROG_IDX.bi, nombre) || (alias ? vxBuscar(VP_PROG_IDX.bi, alias) : null);
    if (b) eq = { esterilizacion: b.esterilizacion, dental: b.dental, endoscopia: b.endoscopia, incardia: b.incardia,
                  mmq_reas: b.mmq_reas, mobiliario: b.mobiliario, otros: b.otros };
  }
  const tot = eq ? VS_LIN.reduce((s, l) => s + (eq[l[0]] || 0), 0) : null;
  const capt = !!(c && c.cc) || cts.length > 0 || pd.contrato;
  const d = {
    key: c ? 'c:' + c.n : 'v:' + vxNorm(nombre), n: nombre, cart: c ? c.n : '',
    region: c && c.r ? vxRegNom(c.r) : pd.region, com: (c && c.com) || pd.com || '',
    eq: eq, tot: tot,
    est: !pri ? 'sin' : pri.dias_vence < 0 ? 'vencido' : pri.dias_vence <= 30 ? 'pronto' : 'vigente',
    pri: pri, otros: cts.filter(k => k !== pri), perdido: perdido, capt: capt,
    pot: capt ? 0 : (c ? (c.pot || 0) : pd.pot), parque: c ? (c.pot_bruto || 0) : null,
    // Cartera ST puede tener al cliente con otro nombre y sin facturación (HUAP = Posta Central):
    // entonces vale la del nombre con que se visitó.
    fac: (c && c.f26) || ((vxBuscar(ix.vis, nombre) || {}).fac || 0),
  };
  VS.memo[nombre] = d;
  return d;
}

function vsLista(tipo) {
  const V = APP_DATA.visitas || {}, w = vsSemana(VS.sem[tipo]);
  const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  return ((tipo === 'real' ? V.realizadas : V.programadas) || [])
    .filter(v => v.f >= w.d0 && v.f <= w.d1 && (VS.eje === 'todas' || v.e === VS.eje))
    .map(v => ({ v: v, d: vsCliente(v.c) }))
    .sort((a, b) => cmp(a.v.f, b.v.f) || cmp(a.v.e, b.v.e) || cmp(a.v.c, b.v.c));
}
function vsResumen(L) {
  const uni = {}, porEje = {};
  L.forEach(x => { uni[x.d.key] = x.d; porEje[x.v.e] = (porEje[x.v.e] || 0) + 1; });
  const cs = Object.keys(uni).map(k => uni[k]);
  return { cs: cs, porEje: porEje, conC: cs.filter(d => d.capt).length,
           pot: cs.reduce((s, d) => s + (d.pot || 0), 0), fac: cs.reduce((s, d) => s + (d.fac || 0), 0) };
}
const vsEjeCorto = e => (VX.NOM[e] || e).split(' ')[0];
const vsLista2 = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
// Días de lunes a viernes con visitas: «lun–mié» si son seguidos.
function vsDiasTxt(L, w) {
  const idx = Array.from(new Set(L.map(x => (new Date(x.v.f + 'T12:00:00').getDay() + 6) % 7))).filter(i => i < 5).sort();
  if (!idx.length || idx.length === 5) return '';
  const seguidos = idx[idx.length - 1] - idx[0] === idx.length - 1;
  return seguidos && idx.length > 1 ? VS_DSEM[idx[0]] + '–' + VS_DSEM[idx[idx.length - 1]] : idx.map(i => VS_DSEM[i]).join(', ');
}

// ── Alertas y próximos pasos: se arman con los datos, no a mano ──
function vsAlertas(tipo, L, R, w) {
  const out = [];
  const nom = d => '<strong style="color:var(--az1)">' + vxEsc(vsNombre(d.n)) + '</strong>';
  const ctr = k => '#' + vxEsc(k.n) + (k.tipo === 'Garantia' ? ' (garantía)' : '');
  R.cs.filter(d => d.est === 'pronto').forEach(d => out.push(nom(d) + ': el contrato ' + ctr(d.pri) + ' vence el ' + vsDiaA(d.pri.fin) +
    ' (en ' + d.pri.dias_vence + ' días); gestionar la renovación' + (tipo === 'prog' ? ' en la visita.' : '.')));
  R.cs.filter(d => d.est === 'vencido').forEach(d => out.push(nom(d) + ': el contrato ' + ctr(d.pri) + ' venció el ' + vsDiaA(d.pri.fin) +
    (d.pri.tipo === 'Garantia' ? '; ofrecer contrato de mantención.' : '; renovar.')));
  R.cs.filter(d => d.perdido).forEach(d => out.push(nom(d) + ': cliente perdido' +
    (d.pot ? '; potencial ST de MM$' + vsM1(d.pot) + ' por recuperar.' : '.')));
  R.cs.filter(d => !d.capt && d.fac >= 10e6).sort((a, b) => b.fac - a.fac).forEach(d => out.push(nom(d) + ': factura MM$' +
    vsM1(d.fac) + ' en ' + ANO_ACTUAL + ' sin contrato; oportunidad de formalizar un convenio de MP.'));
  // Gira fuera de RM y Valparaíso: tres visitas o más a una región.
  const porReg = {};
  L.forEach(x => { const r = x.d.region; if (r && r !== 'Metropolitana' && r !== 'Valparaíso' && r !== 'Sin región') (porReg[r] || (porReg[r] = [])).push(x); });
  Object.keys(porReg).filter(r => porReg[r].length >= 3).forEach(r => {
    const xs = porReg[r], ejes = Array.from(new Set(xs.map(x => vsEjeCorto(x.v.e))));
    const sin = Array.from(new Set(xs.filter(x => !x.d.capt && x.d.pot).map(x => x.d.key))).map(k => xs.find(x => x.d.key === k).d);
    out.push('<strong style="color:var(--az1)">Gira ' + vxEsc(r) + ':</strong> ' + xs.length + ' visitas de ' + vsLista2(ejes) +
      (sin.length ? '; ' + sin.length + (sin.length === 1 ? ' cliente sin contrato con ' : ' clientes sin contrato que suman ') + 'MM$' +
        vsM1(sin.reduce((s, d) => s + d.pot, 0)) + ' de potencial' : '') + '.');
  });
  if (tipo === 'real') {
    const rec = Array.from(new Set(L.filter(x => VS_RECLAMO.test(x.v.m || '')).map(x => vsNombre(x.v.c))));
    if (rec.length) out.push('<strong style="color:var(--az1)">Clientes molestos o con reclamos:</strong> ' + vxEsc(vsLista2(rec)) + '.');
    const cob = Array.from(new Set(L.filter(x => VS_COBRO.test(x.v.m || '')).map(x => vsNombre(x.v.c))));
    if (cob.length) out.push('<strong style="color:var(--az1)">Facturas o pagos pendientes:</strong> ' + vxEsc(vsLista2(cob)) +
      '; revisar con cobranza lo que pide el cliente para liberar el pago.');
  } else {
    const dias = new Set(L.map(x => (new Date(x.v.f + 'T12:00:00').getDay() + 6) % 7));
    const libres = [0, 1, 2, 3, 4].filter(i => !dias.has(i)).map(i => VS_DSEM_L[i]);
    if (L.length && libres.length) out.push('<strong style="color:var(--az1)">Agenda:</strong> ' + vsLista2(libres) + ' sin visitas agendadas.');
  }
  Object.keys(R.porEje).forEach(e => {
    const xs = L.filter(x => x.v.e === e), sin = xs.filter(x => !(x.v.m || '').trim()).length;
    if (sin && sin === xs.length) out.push('<strong style="color:var(--az1)">' + vxEsc(vsEjeCorto(e)) + '</strong> no cargó comentarios en ninguna de sus visitas.');
    else if (sin) out.push('<strong style="color:var(--az1)">' + vxEsc(vsEjeCorto(e)) + ':</strong> ' + sin + (sin === 1 ? ' visita' : ' visitas') + ' sin comentario.');
  });
  const top = R.cs.filter(d => d.pot > 0).sort((a, b) => b.pot - a.pot).slice(0, 3);
  if (top.length) out.push('<strong style="color:var(--az1)">Mayor potencial por capturar:</strong> ' + vxEsc(vsLista2(top.map(d => vsNombre(d.n)))) +
    (top.length > 1 ? ', que suman' : ',') + ' MM$' + vsM1(top.reduce((s, d) => s + d.pot, 0)) + '.');
  return out;
}

function vsTabla(tipo, L, desde) {
  const th = (t, al) => '<th style="padding:.3rem .4rem;font-size:.52rem;font-weight:700;letter-spacing:.04em;color:var(--az1);text-align:' +
    (al || 'left') + ';border-bottom:2px solid var(--az1);white-space:nowrap">' + t + '</th>';
  const td = (v, ex) => '<td style="padding:.28rem .4rem;font-size:.6rem;vertical-align:middle;border-bottom:1px solid var(--brd);' + (ex || '') + '">' + v + '</td>';
  const chip = (t, bg, col) => '<span style="display:inline-block;padding:.05rem .35rem;border-radius:3px;font-size:.52rem;font-weight:700;background:' +
    bg + ';color:' + (col || '#fff') + '">' + t + '</span>';
  const ESTADO = { vigente: ['Vigente', '#1E8E3E'], pronto: ['Vence pronto', '#E07B00'], vencido: ['Vencido', '#C62828'] };
  const mut = t => '<div style="font-size:.5rem;color:var(--mut);line-height:1.25">' + t + '</div>';
  const filas = L.map((x, i) => {
    const v = x.v, d = x.d, k = d.pri;
    const eqTxt = d.eq ? VS_LIN.filter(l => d.eq[l[0]]).map(l => d.eq[l[0]] + ' ' + l[1]).join(' · ') : '';
    const contrato = !k
      ? chip('Sin contrato', 'var(--gy)', 'var(--txt)') + (d.perdido ? ' <strong style="font-size:.57rem">cliente perdido</strong>' : '')
      : chip(ESTADO[d.est][0], ESTADO[d.est][1]) + ' <strong>#' + vxEsc(k.n) + '</strong>' + (k.tipo === 'Garantia' ? ' (garantía)' : '') +
        mut((d.est === 'vencido' ? 'venció ' : 'vence ') + vsDiaA(k.fin) + (k.val ? ' · MM$' + vsM1(k.val) : '') +
          (d.otros.length ? ' · + ' + d.otros.map(o => '#' + vxEsc(o.n) + (o.dias_vence < 0 ? ' vencido' : '')).join(', ') : ''));
    const pot = d.capt
      ? '<div style="font-size:.53rem;font-weight:700;color:var(--teal)">Capturado</div>' + (d.parque ? mut('(' + vsM1(d.parque) + ')') : '')
      : d.pot == null ? '<span style="color:var(--mut)">—</span>'
      : d.pot ? chip(vsM1(d.pot), '#FFC000', '#000') : '<span style="color:var(--mut)">0,0</span>';
    const m = (v.m || '').trim() || (tipo === 'prog' && v.t && v.t !== 'Visita Cobertura' ? v.t : '');
    const alerta = ((VS_RECLAMO.test(v.m || '') || (tipo === 'prog' && d.est === 'pronto')) ? '<span style="color:#C62828">⚠</span> ' : '') +
      (VS_COBRO.test(v.m || '') ? '<span title="Factura o pago pendiente" style="color:#B86E00;font-weight:800">$</span> ' : '');
    return '<tr style="background:' + ((i + (desde || 0)) % 2 ? 'var(--bg2)' : 'transparent') + '">' +
      td('<strong style="color:var(--az1)">' + vsDia(v.f) + '</strong>', 'white-space:nowrap') +
      td('<span title="' + vxEsc(VX.NOM[v.e] || v.e) + '" style="display:inline-block;width:.55rem;height:.55rem;border-radius:50%;background:' +
        (VX.COL[v.e] || '#003F7F') + '"></span>', 'text-align:center;padding:.28rem .15rem') +
      td('<strong>' + vxEsc(vsNombre(v.c)) + '</strong>' + (v.k ? mut(vxEsc(v.k)) : ''), 'min-width:150px;max-width:220px') +
      td('<span style="color:var(--az2)">' + vxEsc(d.region === 'Metropolitana' ? 'RM' : d.region) + '</span>', 'white-space:nowrap') +
      td(d.tot == null ? '<span style="color:var(--mut)">s/i</span>' : '<strong>' + d.tot + '</strong>' + (eqTxt ? mut(eqTxt) : ''), 'white-space:nowrap') +
      td(contrato, 'min-width:150px') +
      td(pot, 'text-align:right;white-space:nowrap') +
      td(d.fac ? '<strong style="color:#1E8E3E">' + vsM1(d.fac) + '</strong>' : '<span style="color:var(--mut)">0,0</span>', 'text-align:right;white-space:nowrap') +
      td(m ? '<span style="line-height:1.3">' + alerta + vxEsc(m) + '</span>' : alerta + '<span style="color:var(--mut)">' + (tipo === 'prog' ? 'Prospección' : 'Sin comentario') + '</span>',
        'min-width:260px;font-size:.57rem') + '</tr>';
  }).join('');
  return '<table style="width:100%;border-collapse:collapse"><thead><tr>' + th('FECHA') + th('') + th('CLIENTE') + th('REGIÓN') + th('EQUIPOS ST') +
    th('CONTRATO') + th('POT. ST MM$', 'right') + th('FACT. ' + String(ANO_ACTUAL).slice(2), 'right') +
    th(tipo === 'real' ? 'COMENTARIO / PRÓXIMO PASO' : 'COMENTARIO / OBJETIVO') + '</tr></thead><tbody>' + filas + '</tbody></table>';
}

function vsCaja(tipo) {
  const box = document.getElementById('vs-' + tipo + '-box');
  if (!box) return;
  const w = vsSemana(VS.sem[tipo]), L = vsLista(tipo), R = vsResumen(L), real = tipo === 'real';
  const tit = document.getElementById('vs-' + tipo + '-tit');
  if (tit) tit.textContent = vsTitulo(tipo);
  const nav = document.getElementById('vs-' + tipo + '-nav');
  const b = (t, fn, on, ttl) => '<button class="btn' + (on ? ' on' : '') + '" onclick="' + fn + '" title="' + ttl + '" style="font-size:.57rem;padding:.16rem .5rem">' + t + '</button>';
  const base = vsBase(tipo);
  if (nav) nav.innerHTML = b('‹', 'vsSem(\'' + tipo + '\',-1)', false, 'Semana anterior') +
    b(base === 0 ? 'Esta semana' : 'Próxima semana', 'vsSem(\'' + tipo + '\',0)', VS.sem[tipo] === base, 'Volver a la semana ' + (real ? 'de la fecha de corte' : base === 0 ? 'en curso' : 'siguiente')) +
    b('›', 'vsSem(\'' + tipo + '\',1)', false, 'Semana siguiente');
  const hoy = vsHoy();
  if (!L.length) {
    box.innerHTML = '<div style="padding:1.2rem;text-align:center;color:var(--mut);font-size:.65rem;line-height:1.6">' +
      (real ? 'No hay visitas registradas' : 'No hay visitas programadas') + ' entre el ' + vsDiaA(w.d0) + ' y el ' + vsDiaA(w.d1) +
      (VS.eje === 'todas' ? '' : ' para ' + vxEsc(VX.NOM[VS.eje] || VS.eje)) + '.' +
      (!real && w.d1 <= hoy ? '<br>Las programadas son las visitas con fecha posterior al corte de datos (' + vsDiaA(hoy) + ').' : '') +
      (real && w.d0 > hoy ? '<br>La semana es posterior al corte de datos (' + vsDiaA(hoy) + ').' : '') + '</div>';
    return;
  }
  box.innerHTML = vsArmar(tipo, L, R, w, hoy, real);
}

// Contenido de la tarjeta. P, si viene, es una parte del exportable dividido:
// los KPIs, las alertas y el top 5 son de la semana completa y sólo la tabla
// lleva las filas de esa parte.
function vsArmar(tipo, L, R, w, hoy, real, P) {
  // Responsables, como en la lámina del comité
  const ejes = Object.keys(R.porEje).sort();
  const cab = '<div style="display:flex;gap:.45rem;flex-wrap:wrap;margin-bottom:.6rem">' + ejes.map(e =>
    '<span style="display:inline-flex;align-items:center;gap:.4rem;padding:.25rem .75rem;border-radius:14px;background:' + (VX.COL[e] || '#003F7F') +
    ';color:#fff;font-size:.62rem"><span style="width:.45rem;height:.45rem;border-radius:50%;background:#fff"></span><strong>' +
    vxEsc(VX.NOM[e] || e) + '</strong><strong style="font-size:.75rem;margin-left:.3rem">' + R.porEje[e] + '</strong> ' +
    (R.porEje[e] === 1 ? 'visita' : 'visitas') + '</span>').join('') + '</div>';
  const dias = vsDiasTxt(L, w);
  const k = (col, val, lbl, sub, fondo) => '<div class="kpi" style="--kc:' + col + (fondo ? ';background:' + fondo + ';border-color:' + fondo : '') + '">' +
    '<div class="kpi-lbl"' + (fondo ? ' style="color:inherit"' : '') + '>' + lbl + '</div><div class="kpi-val"' + (fondo ? ' style="color:inherit"' : '') + '>' + val +
    '</div><div class="kpi-sub"' + (fondo ? ' style="color:inherit;opacity:.85"' : '') + '>' + sub + '</div></div>';
  const kpis = '<div class="g4" style="margin-bottom:.75rem">' +
    k('var(--az1)', L.length, 'Visitas', ejes.map(e => vxEsc(vsEjeCorto(e)) + ' ' + R.porEje[e]).join(' · ') +
      (!real && dias ? ' · agenda cargada solo ' + dias : '')) +
    k('var(--az2)', R.cs.length, real ? 'Clientes únicos' : 'Clientes', R.conC + ' con contrato · ' + (R.cs.length - R.conC) + ' sin contrato') +
    '<div style="color:#000">' + k('#FFC000', 'MM$' + vsM1(R.pot), 'Potencial ST por capturar', 'Suma de clientes sin contrato', '#FFC000') + '</div>' +
    '<div style="color:#fff">' + k('#1E8E3E', 'MM$' + vsM1(R.fac), 'Facturación ' + ANO_ACTUAL, (real ? 'Clientes visitados' : 'Clientes a visitar') +
      ', 1-ene al ' + vsDia(hoy), '#1E8E3E') + '</div>' +
    '</div>';
  const al = vsAlertas(tipo, L, R, w);
  const top = R.cs.filter(d => d.pot > 0).sort((a, b) => b.pot - a.pot).slice(0, 5);
  const maxP = top.length ? top[0].pot : 1;
  const lado = '<div style="background:var(--bg2);border-radius:6px;padding:.65rem .8rem;margin-bottom:.8rem">' +
    '<div style="font-size:.66rem;font-weight:700;color:var(--az1);margin-bottom:.45rem">Alertas y próximos pasos</div>' +
    (al.length ? al.map(t => '<div style="display:flex;gap:.45rem;font-size:.6rem;line-height:1.45;margin-bottom:.4rem">' +
      '<span style="color:#C62828;font-size:.55rem;margin-top:.12rem">◆</span><span>' + t + '</span></div>').join('')
      : '<div style="font-size:.6rem;color:var(--mut)">Sin alertas en la semana.</div>') + '</div>' +
    (top.length ? '<div style="display:flex;align-items:baseline;margin-bottom:.4rem"><span style="font-size:.66rem;font-weight:700;color:var(--az1)">Top ' + top.length +
      ' potencial ST por capturar</span><span style="margin-left:auto;font-size:.55rem;color:var(--mut)">MM$</span></div>' +
      top.map(d => '<div style="display:flex;align-items:center;gap:.45rem;margin-bottom:.3rem">' +
        '<span style="flex:0 0 42%;text-align:right;font-size:.57rem;font-weight:700;line-height:1.2" title="' +
        vxEsc(vsNombre(d.n)) + '">' + vxEsc(vsNombre(d.n)) + '</span><span style="flex:1;display:flex;align-items:center;gap:.3rem">' +
        '<span style="height:.75rem;width:' + Math.max(4, d.pot / maxP * 80) + '%;background:#FFC000;border-radius:2px"></span>' +
        '<span style="font-size:.57rem;font-weight:700">' + vsM1(d.pot) + '</span></span></div>').join('') : '');
  return cab + kpis +
    '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(230px,300px);gap:.9rem;align-items:start">' +
    '<div style="overflow-x:auto">' + vsTabla(tipo, P ? P.filas : L, P ? P.desde : 0) + '</div><div>' + lado + '</div></div>' +
    '<p style="font-size:.54rem;color:var(--mut);margin:.6rem 0 0;line-height:1.5"><strong>Potencial ST por capturar:</strong> valor anual estimado de ' +
    'mantención de los equipos con potencial ST en la base instalada del cliente que no están bajo contrato. Si el cliente tiene contrato se muestra ' +
    'como «Capturado» y el valor del parque va entre paréntesis. <strong>Facturación ' + ANO_ACTUAL + ':</strong> facturación real del 1-ene al ' +
    vsDiaA(hoy) + '. <strong>Vence pronto:</strong> contrato que vence en 30 días o menos. ⚠: el comentario menciona un reclamo o un cliente molesto' +
    (real ? '' : ', o el contrato vence pronto') + '; $: factura o pago pendiente. Fuente: hoja VISITAS, Cartera ST y contratos; datos al ' + vsDiaA(hoy) + '.</p>';
}

function vsRender() {
  if (VS.sem.prog == null) VS.sem.prog = vsBase('prog');
  if (!document.getElementById('vs-real-box')) return;
  const V = APP_DATA.visitas || {};
  if (!V.realizadas && !V.programadas) return;
  // Una tarjeta a la vista: el selector elige realizadas o programadas.
  const n = t => vsLista(t).length;
  vpBotones('vs-vista', [{ k: 'real', t: 'Realizadas (' + n('real') + ')' }, { k: 'prog', t: 'Programadas (' + n('prog') + ')' }], VS.vista, 'vsVista');
  vpBotones('vs-eje', [{ k: 'todas', t: 'Ambos' }].concat(Object.keys(VX.NOM).map(e => ({ k: e, t: VX.NOM[e], col: VX.COL[e] }))), VS.eje, 'vsEje');
  ['real', 'prog'].forEach(t => {
    const card = document.getElementById('vs-' + t + '-card');
    if (card) card.style.display = VS.vista === t ? '' : 'none';
  });
  vsCaja(VS.vista);
}
function vsVista(t) { VS.vista = t; vsRender(); }
function vsEje(e) { VS.eje = e; vsRender(); }
function vsSem(tipo, d) { VS.sem[tipo] = d === 0 ? vsBase(tipo) : VS.sem[tipo] + d; vsRender(); }

// Una semana cargada no cabe en una lámina: la tabla se parte en el menor
// número de partes iguales (en filas) con las que cada una entra en un 16:9.
// Como el alto de una fila depende del largo del comentario, no se adivina
// cuántas caben: se arma cada parte fuera de pantalla con el ancho del
// exportable y se mide.
const VS_EXP_ANCHO = 1600;
const VS_EXP_ALTO = VS_EXP_ANCHO * 9 / 16 - 85;   // menos el encabezado y los márgenes del exportable

async function vsExportar(tipo) {
  const L = vsLista(tipo), R = vsResumen(L), w = vsSemana(VS.sem[tipo]), hoy = vsHoy(), real = tipo === 'real';
  const base = {
    titulo: vsTitulo(tipo), sub: VS.eje === 'todas' ? '' : VX.NOM[VS.eje],
    archivo: (tipo === 'real' ? 'Visitas_realizadas_' : 'Visitas_programadas_') + w.d0,
    btn: 'vs-' + tipo + '-exp', ancho: VS_EXP_ANCHO,
  };
  const box = document.getElementById('vs-' + tipo + '-box');
  if (!L.length || !box) return exportarPanel(Object.assign({ ids: ['vs-' + tipo + '-box'] }, base));

  const tmp = document.createElement('div');
  tmp.id = 'vs-exp-parte';
  tmp.style.cssText = 'position:absolute;left:-99999px;top:0;width:' + (VS_EXP_ANCHO - 48) + 'px;background:#fff';
  box.parentNode.appendChild(tmp);   // dentro de la hoja, para que lo pinte el mismo CSS
  const partes = k => {
    const n = Math.ceil(L.length / k), out = [];
    for (let i = 0; i < k; i++) {
      // Reparto parejo: las primeras partes llevan una fila más si no da exacto.
      const ini = Math.round(i * L.length / k), fin = Math.round((i + 1) * L.length / k);
      if (fin > ini) out.push({ desde: ini, filas: L.slice(ini, fin), parte: i + 1, de: k });
    }
    return n ? out : [];
  };
  const alto = P => { tmp.innerHTML = vsArmar(tipo, L, R, w, hoy, real, P); return tmp.offsetHeight; };
  try {
    let k = 1, lst = partes(1);
    while (k < L.length && lst.some(P => alto(P) > VS_EXP_ALTO)) { k++; lst = partes(k); }
    if (k === 1) { tmp.remove(); return exportarPanel(Object.assign({ ids: ['vs-' + tipo + '-box'] }, base)); }
    for (const P of lst) {
      tmp.innerHTML = vsArmar(tipo, L, R, w, hoy, real, P);
      await exportarPanel(Object.assign({}, base, {
        ids: ['vs-exp-parte'], titulo: base.titulo + ' · parte ' + P.parte + ' de ' + P.de,
        sub: [base.sub, 'filas ' + (P.desde + 1) + '–' + (P.desde + P.filas.length) + ' de ' + L.length].filter(Boolean).join(' · '),
        archivo: base.archivo + '_parte' + P.parte + 'de' + P.de, soloDescarga: true,
      }));
    }
    if (window.hdSalida === 'copiar') hdAviso('Se descargaron ' + lst.length + ' imágenes: el portapapeles sólo guarda una');
  } finally {
    tmp.remove();
  }
}

window.vsExcel = function (tipo) {
  if (typeof XLSX === 'undefined') { alert('Librería Excel no cargada.'); return; }
  const L = vsLista(tipo), R = vsResumen(L), w = vsSemana(VS.sem[tipo]);
  const cab = t => ({ v: t, t: 's', s: { font: { bold: true, sz: 9, color: { rgb: 'FFFFFF' } },
    fill: { patternType: 'solid', fgColor: { rgb: '002D73' } }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true } } });
  const neg = t => ({ v: t, t: 's', s: { font: { bold: true } } });
  const EST = { sin: 'Sin contrato', vigente: 'Vigente', pronto: 'Vence pronto', vencido: 'Vencido' };
  const aoa = [[{ v: vsTitulo(tipo), t: 's', s: { font: { bold: true, sz: 13, color: { rgb: '002D73' } } } }],
    ['Datos al ' + vsDiaA(vsHoy()) + (VS.eje === 'todas' ? '' : ' · ' + (VX.NOM[VS.eje] || VS.eje))], [],
    [neg('Visitas'), L.length, Object.keys(R.porEje).map(e => vsEjeCorto(e) + ' ' + R.porEje[e]).join(' · ')],
    [neg(tipo === 'real' ? 'Clientes únicos' : 'Clientes'), R.cs.length, R.conC + ' con contrato · ' + (R.cs.length - R.conC) + ' sin contrato'],
    [neg('Potencial ST por capturar ($)'), Math.round(R.pot), 'Suma de clientes sin contrato'],
    [neg('Facturación ' + ANO_ACTUAL + ' ($)'), Math.round(R.fac), '1-ene al ' + vsDiaA(vsHoy())], []];
  const fila0 = aoa.length;
  aoa.push(['Fecha', 'Ejecutivo', 'Cliente (como se registró)', 'Cliente en Cartera ST', 'Región', 'Comuna', 'Equipos ST',
    'Esterilización', 'Dental', 'Endoscopía', 'Otras líneas', 'Estado contrato', 'N° contrato', 'Tipo', 'Vence', 'Monto contrato ($)',
    'Otros contratos', 'Cliente perdido', 'Potencial ST ($)', 'Parque capturado ($)', 'Facturación ' + ANO_ACTUAL + ' ($)',
    'Actividad', 'Asunto', 'Contacto', 'Comentario'].map(cab));
  L.forEach(x => {
    const v = x.v, d = x.d, k = d.pri, eq = d.eq || {};
    aoa.push([v.f.split('-').reverse().join('-'), VX.NOM[v.e] || v.e, v.c, d.cart, d.region, d.com, d.tot == null ? '' : d.tot,
      eq.esterilizacion || 0, eq.dental || 0, eq.endoscopia || 0,
      (eq.incardia || 0) + (eq.mmq_reas || 0) + (eq.mobiliario || 0) + (eq.otros || 0),
      EST[d.est], k ? k.n : '', k ? (k.tipo === 'Garantia' ? 'Garantía' : k.tipo) : '', k ? k.fin.split('-').reverse().join('-') : '',
      k ? Math.round(k.val || 0) : '', d.otros.map(o => '#' + o.n + (o.dias_vence < 0 ? ' (vencido)' : '')).join(', '),
      d.perdido ? 'Sí' : '', d.capt ? '' : (d.pot == null ? '' : Math.round(d.pot)), d.capt && d.parque ? Math.round(d.parque) : '',
      Math.round(d.fac || 0), v.t || '', v.a || '', v.k || '', v.m || '']);
  });
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [10, 16, 40, 40, 14, 16, 9, 9, 7, 9, 9, 13, 10, 10, 11, 15, 22, 9, 15, 15, 15, 16, 30, 26, 90].map(n => ({ wch: n }));
  ws['!freeze'] = { xSplit: 3, ySplit: fila0 + 1 };
  [5, 6].forEach(r => { const ref = XLSX.utils.encode_cell({ r: r, c: 1 }); if (ws[ref]) ws[ref].z = '#,##0'; });
  for (let i = 0; i < L.length; i++) {
    const r = fila0 + 1 + i;
    [15, 18, 19, 20].forEach(c => { const ref = XLSX.utils.encode_cell({ r: r, c: c }); if (ws[ref]) ws[ref].z = '#,##0'; });
    const rc = XLSX.utils.encode_cell({ r: r, c: 24 });
    if (ws[rc]) ws[rc].s = { alignment: { wrapText: true, vertical: 'top' } };
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, tipo === 'real' ? 'Realizadas' : 'Programadas');
  const al = vsAlertas(tipo, L, R, w).map(t => [t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')]);
  const ws2 = XLSX.utils.aoa_to_sheet([[cab('Alertas y próximos pasos')]].concat(al.length ? al : [['Sin alertas en la semana.']]));
  ws2['!cols'] = [{ wch: 120 }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Alertas');
  XLSX.writeFile(wb, (tipo === 'real' ? 'Visitas_realizadas_' : 'Visitas_programadas_') + w.d0 + '.xlsx');
};

// ═══════════════════════════════════════════════════════════════
// PRINCIPALES HALLAZGOS — se arman solos con los comentarios que Eglys y
// Cristián dejan en cada visita (APP_DATA.visitas.realizadas, campo «m»).
//   · Las «fichas de visita» (1. Base instalada … 11. Próximo paso) se
//     separan por campo y se descarta el texto de la plantilla que quedó sin
//     completar, para que sus palabras («licitación», «fallas», «repuestos»…)
//     no cuenten como hallazgos.
//   · Cada comentario se clasifica por temas con palabras clave. Un tema es
//     un hallazgo cuando aparece en al menos una visita del período; se
//     ordenan por cantidad de visitas.
//   · De las fichas además se listan las oportunidades (campo 5, con su monto
//     en UF si lo trae), los dolores del cliente (7) y la competencia (8).
// Se recalcula con cada actualización del Excel: no hay textos escritos a mano.
// ═══════════════════════════════════════════════════════════════
const VH = { eje: 'todos', per: '90' };

const VH_CAMPOS = ['Base instalada', 'Estado de equipos', 'Contrato vigente', 'Cobertura actual', 'Oportunidad',
  'Presupuesto y modalidad de compra', 'Dolor principal', 'Competencia', 'Contactos clave', 'Hito próximo', 'Próximo paso'];
// Texto de la plantilla de la ficha: si un campo trae esto, está sin completar.
const VH_PLANTILLA = ['equipo / marca / modelo / cantidad', 'operativo / con fallas / fuera de servicio',
  'si/no / proveedor / alcance / fecha de vencimiento', 'preventivo / correctivo / repuestos / sla',
  'necesidad identificada / care de interes', 'si/no / monto estimado / licitacion', 'problema concreto que necesita resolver',
  'proveedor actual y principal brecha', 'usuario tecnico / mantenimiento / compras', 'proximo mantenimiento, vencimiento contractual',
  'accion concreta + responsable + fecha'];

// Temas: título, descripción corta y palabras clave (sin tildes, en minúscula).
const VH_TEMAS = [
  { k: 'oport', t: 'Oportunidades de contrato o cotización', ico: '💼',
    w: ['cotiz', 'propuesta', 'oferta', 'ofrecer', 'contrato de mantenc', 'plan de mantenc', 'programa de mantenc', 'care',
        'interes en', 'interesad', 'cubrir preventivo', 'nuevo contrato', 'ampliar', 'ampliacion'] },
  { k: 'licit', t: 'Licitaciones y compras públicas', ico: '📑',
    w: ['licitac', 'convenio marco', 'compra agil', 'mercado public', 'trato directo', 'bases de licit', 'chilecompra'] },
  { k: 'comp', t: 'Competencia y servicio de terceros', ico: '⚔️',
    w: ['competencia', 'otro proveedor', 'proveedor externo', 'servicio externo', 'tecnico propio', 'ellos mismos',
        'terceros', 'sin representacion', 'otra empresa', 'servicio tecnico anterior'] },
  { k: 'falla', t: 'Equipos con fallas o detenidos', ico: '⚠️',
    w: ['falla', 'detenid', 'fuera de servicio', 'no funciona', 'no opera', 'averi', 'equipo critico', 'inoperativ', 'en panne'] },
  { k: 'recl', t: 'Reclamos e insatisfacción', ico: '😠',
    w: ['molest', 'reclamo', 'insatisf', 'queja', 'malestar', 'demora', 'retraso', 'extravi', 'mala experiencia', 'disconform', 'subsanar'] },
  { k: 'rep', t: 'Repuestos y stock', ico: '🔩',
    w: ['repuesto', 'stock', 'pieza', 'insumo'] },
  { k: 'renov', t: 'Renovaciones y vencimientos de contrato', ico: '🔁',
    w: ['renov', 'vencim', 'vence', 'termino del contrato', 'termino de contrato', 'fin del contrato', 'fecha final del contrato'] },
  { k: 'cert', t: 'Certificados, cobranza y facturación', ico: '🧾',
    w: ['certificado', 'cobro', 'cobranza', 'pago', 'factura', 'orden de compra'] },
  { k: 'equipo', t: 'Venta o recambio de equipos', ico: '🆕',
    w: ['recambio', 'reposicion', 'compra de equipo', 'equipo nuevo', 'nuevos equipos', 'renovacion de equipo', 'adquisicion', 'adquirir'] },
  { k: 'capa', t: 'Capacitación', ico: '🎓',
    w: ['capacitac', 'induccion', 'entrenamiento', 'capacitar'] },
];

function _vhNorm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function _vhEsc(x){ return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function _vhFecha(iso){ const p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '-' + p[1] + '-' + p[0] : (iso || '—'); }
function _vhEjeCorto(e){ return /^eglys/i.test(e || '') ? 'Eglys' : /^cristi/i.test(e || '') ? 'Cristián' : (e || ''); }

// Separa una ficha en sus 11 campos. Devuelve null si el comentario no es ficha.
// Las etiquetas se buscan sin importar tildes ni mayúsculas («Hito proximo» o «Hito próximo»).
function _vhEtiqueta(c){
  const V = { a: '[aá]', e: '[eé]', i: '[ií]', o: '[oó]', u: '[uú]' };
  return _vhNorm(c).replace(/[aeiou]/g, x => V[x]).replace(/ /g, '\\s+');
}
function _vhFicha(m){
  const t = String(m || '');
  if(!/1\.\s*Base instalada\s*:/i.test(t)) return null;
  const pos = [];
  VH_CAMPOS.forEach(function(c, i){
    const mm = new RegExp('(?:^|\\s)' + (i + 1) + '\\.\\s*' + _vhEtiqueta(c) + '\\s*:', 'i').exec(t);
    if(mm) pos.push({ i: i, ini: mm.index, fin: mm.index + mm[0].length });
  });
  pos.sort((a, b) => a.ini - b.ini);
  const f = {};
  pos.forEach(function(p, j){
    let v = t.slice(p.fin, j + 1 < pos.length ? pos[j + 1].ini : t.length).trim().replace(/^[\s\-–:]+|[\s\-–]+$/g, '');
    const vn = _vhNorm(v);
    if(!vn || VH_PLANTILLA.some(ph => vn.indexOf(ph) >= 0)) v = '';
    f[VH_CAMPOS[p.i]] = v;
  });
  return f;
}

// Texto útil de un comentario: si es ficha, sólo los valores completados.
function _vhTexto(r){
  const f = _vhFicha(r.m);
  if(!f) return { txt: String(r.m || '').replace(/^FICHA DE VISITA\s*/i, ''), ficha: null, vacia: !String(r.m || '').trim() };
  const vals = VH_CAMPOS.filter(c => f[c]).map(c => c + ': ' + f[c]);
  return { txt: vals.join('. '), ficha: f, vacia: !vals.length };
}

// Frase del comentario alrededor de la primera palabra clave encontrada.
function _vhFrase(txt, palabras){
  const n = _vhNorm(txt);
  let p = -1;
  palabras.forEach(w => { const i = n.indexOf(w); if(i >= 0 && (p < 0 || i < p)) p = i; });
  if(p < 0) return txt.slice(0, 180);
  let ini = Math.max(0, n.lastIndexOf('.', p - 1) + 1, p - 140);
  let fin = n.indexOf('.', p); fin = fin < 0 ? Math.min(txt.length, p + 160) : Math.min(fin + 1, p + 200);
  return (ini > 0 ? '…' : '') + txt.slice(ini, fin).trim() + (fin < txt.length ? '…' : '');
}

function _vhBase(){
  const R = ((APP_DATA.visitas || {}).realizadas || []).filter(r => r.e && r.f);
  const ult = R.reduce((m, r) => r.f > m ? r.f : m, '');
  let desde = '';
  if(VH.per !== 'ano' && ult){
    const d = new Date(ult + 'T12:00:00'); d.setDate(d.getDate() - parseInt(VH.per, 10) + 1);
    desde = d.toISOString().slice(0, 10);
  }
  const L = R.filter(r => (VH.eje === 'todos' || r.e === VH.eje) && (!desde || r.f >= desde));
  return { L: L, ult: ult, desde: desde || (L.length ? L.reduce((m, r) => r.f < m ? r.f : m, L[0].f) : '') };
}

function _vhChips(id, opts, act, fn){
  const box = document.getElementById(id);
  if(!box) return;
  box.innerHTML = opts.map(o => '<button class="btn' + (o[0] === act ? ' on' : '') + '" style="font-size:.57rem" onclick="' + fn + '(\'' + o[0] + '\')">' + o[1] + '</button>').join('');
}
function vhSetEje(v){ VH.eje = v; vhRender(); }
function vhSetPer(v){ VH.per = v; vhRender(); }

function vhRender(){
  const box = document.getElementById('vh-box');
  if(!box) return;
  const ejes = Array.from(new Set(((APP_DATA.visitas || {}).realizadas || []).map(r => r.e).filter(Boolean))).sort();
  _vhChips('vh-eje', [['todos', 'Todos']].concat(ejes.map(e => [e, _vhEjeCorto(e)])), VH.eje, 'vhSetEje');
  _vhChips('vh-per', [['30', 'Últimos 30 días'], ['90', 'Últimos 90 días'], ['ano', 'Año ' + ANO_ACTUAL]], VH.per, 'vhSetPer');

  const B = _vhBase();
  if(!B.L.length){
    box.innerHTML = '<p style="padding:1rem;color:var(--mut);font-style:italic;font-size:.65rem">Sin visitas en el período elegido.</p>';
    return;
  }
  const V = B.L.map(r => Object.assign({ r: r }, _vhTexto(r)));
  const conTxt = V.filter(v => !v.vacia);
  const nf = x => Math.round(x || 0).toLocaleString('es-CL');
  const pct = (a, b) => b ? (a / b * 100).toFixed(0) + '%' : '0%';

  // ── Clasificación por tema ─────────────────────────────────
  const temas = VH_TEMAS.map(function(T){
    const hits = conTxt.filter(v => { const n = _vhNorm(v.txt); return T.w.some(w => n.indexOf(w) >= 0); });
    const cli = new Set(hits.map(v => v.r.c));
    const porEje = {};
    hits.forEach(v => { const e = _vhEjeCorto(v.r.e); porEje[e] = (porEje[e] || 0) + 1; });
    return Object.assign({}, T, { hits: hits.sort((a, b) => a.r.f < b.r.f ? 1 : -1), nCli: cli.size, porEje: porEje });
  }).filter(T => T.hits.length).sort((a, b) => b.hits.length - a.hits.length);

  // ── Fichas: oportunidades, dolores y competencia ───────────
  const fichas = V.filter(v => v.ficha && !v.vacia);
  const fichasVacias = V.filter(v => v.ficha && v.vacia);
  const oport = fichas.filter(v => v.ficha['Oportunidad']).map(function(v){
    const o = v.ficha['Oportunidad'];
    const mUF = /([\d][\d\.\s]*(?:,\d+)?)\s*UF/i.exec(o) || /([\d][\d\.\s]*(?:,\d+)?)\s*UF/i.exec(v.ficha['Presupuesto y modalidad de compra'] || '');
    const uf = mUF ? parseFloat(mUF[1].replace(/[\s\.]/g, '').replace(',', '.')) : 0;
    return { v: v, o: o, uf: isFinite(uf) ? uf : 0 };
  });
  const totUF = oport.reduce((s, x) => s + x.uf, 0);

  // ── 3 indicadores clave ───────────────────────────────────
  // Cada uno agrupa temas y campos de ficha y cuenta clientes y visitas
  // distintos (una visita cuenta una vez aunque caiga en varios temas).
  const per = B.desde ? 'del ' + _vhFecha(B.desde) + ' al ' + _vhFecha(B.ult) : '';
  const tema = k => (temas.find(T => T.k === k) || { hits: [] }).hits;
  const unir = listas => Array.from(new Set([].concat.apply([], listas)));
  const topCli = vs => {
    const c = {}; vs.forEach(v => { c[v.r.c] = (c[v.r.c] || 0) + 1; });
    return Object.keys(c).sort((a, b) => c[b] - c[a] || a.localeCompare(b, 'es')).slice(0, 3)
      .map(k => _vhEsc(k) + (c[k] > 1 ? ' (' + c[k] + ')' : '')).join(' · ');
  };
  const nCli = vs => new Set(vs.map(v => v.r.c)).size;
  const vOport = unir([tema('oport'), tema('licit'), tema('equipo'), oport.map(x => x.v)]);
  const vRecl = tema('recl'), vFalla = tema('falla'), vRiesgo = unir([vRecl, vFalla]);
  const vComp = unir([tema('comp'), fichas.filter(v => v.ficha['Competencia'])]);
  const kpi = (col, ico, lbl, vs, extra) => '<div class="kpi" style="--kc:' + col + ';flex:1;min-width:210px">' +
    '<div class="kpi-lbl">' + ico + ' ' + lbl + '</div>' +
    '<div class="kpi-val">' + nf(nCli(vs)) + ' <span style="font-size:.6rem;font-weight:600;color:var(--mut)">clientes</span></div>' +
    '<div class="kpi-sub">' + nf(vs.length) + ' visitas · ' + pct(vs.length, conTxt.length) + ' de las con comentario' + (extra ? ' · ' + extra : '') + '</div>' +
    '<div style="font-size:.56rem;color:var(--mut);margin-top:.3rem;line-height:1.4">' + (vs.length ? 'Más mencionados: ' + topCli(vs) : 'Sin menciones en el período') + '</div></div>';
  const kpis = '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin:0 0 .7rem">' +
    kpi('var(--teal)', '💼', 'Oportunidades comerciales', vOport, totUF ? '<strong>' + nf(totUF) + ' UF</strong> estimadas' : (oport.length ? nf(oport.length) + ' en fichas' : '')) +
    kpi('var(--am)', '⚠️', 'Clientes que requieren atención', vRiesgo, nf(vRecl.length) + ' con reclamo · ' + nf(vFalla.length) + ' con equipos con falla') +
    kpi('var(--or)', '⚔️', 'Presencia de competencia', vComp, '') + '</div>';
  const sinCom = V.filter(v => v.vacia);
  const registro = sinCom.length ? '<div style="font-size:.58rem;color:var(--mut);margin:-.3rem 0 .6rem">📝 ' + nf(sinCom.length) + ' de ' + nf(V.length) +
    ' visitas sin comentario útil' + (fichasVacias.length ? ' (' + nf(fichasVacias.length) + ' fichas con la plantilla sin completar)' : '') + '; no entran en los indicadores.</div>' : '';

  // ── Tarjetas por tema (desplegables) ───────────────────────
  const det = (titulo, filas, abierto) => '<details' + (abierto ? ' open' : '') + ' style="border:1px solid var(--brd);border-radius:6px;margin-bottom:.4rem;background:var(--bg2)">' +
    '<summary style="cursor:pointer;padding:.45rem .7rem;font-size:.66rem;font-weight:700;color:var(--az1)">' + titulo + '</summary>' +
    '<div style="padding:0 .7rem .55rem;max-height:340px;overflow:auto">' + filas + '</div></details>';
  const filaVis = (v, frase) => '<div style="padding:.32rem 0;border-bottom:1px solid var(--gy2);font-size:.62rem;line-height:1.45">' +
    '<span style="font-family:\'Roboto Mono\',monospace;font-size:.56rem;color:var(--mut)">' + _vhFecha(v.r.f) + '</span> · ' +
    '<strong>' + _vhEsc(v.r.c) + '</strong> <span style="color:var(--mut)">· ' + _vhEjeCorto(v.r.e) + '</span><br>' +
    '<span style="color:var(--txt)">' + _vhEsc(frase) + '</span></div>';

  const temasHtml = temas.map(T => det(T.ico + ' ' + T.t + ' <span style="font-weight:400;color:var(--mut)">· ' + nf(T.hits.length) + ' visitas · ' + nf(T.nCli) + ' clientes</span>',
    T.hits.map(v => filaVis(v, _vhFrase(v.txt, T.w))).join(''))).join('');

  const oportHtml = oport.length ? det('💰 Oportunidades registradas en fichas <span style="font-weight:400;color:var(--mut)">· ' + nf(oport.length) +
      (totUF ? ' · ' + nf(totUF) + ' UF estimadas' : '') + '</span>',
    '<table class="tbl" style="font-size:.6rem"><thead><tr><th>Fecha</th><th>Cliente</th><th>Ejecutivo</th><th>Oportunidad</th><th class="num">UF</th>' +
    '<th>Modalidad</th><th>Hito próximo</th><th>Próximo paso</th></tr></thead><tbody>' +
    oport.sort((a, b) => b.uf - a.uf || (a.v.r.f < b.v.r.f ? 1 : -1)).map(x => '<tr><td style="white-space:nowrap">' + _vhFecha(x.v.r.f) + '</td><td>' + _vhEsc(x.v.r.c) +
      '</td><td>' + _vhEjeCorto(x.v.r.e) + '</td><td>' + _vhEsc(x.o) + '</td><td class="num">' + (x.uf ? nf(x.uf) : '—') + '</td><td>' +
      _vhEsc(x.v.ficha['Presupuesto y modalidad de compra'] || '—') + '</td><td>' + _vhEsc(x.v.ficha['Hito próximo'] || '—') + '</td><td>' +
      _vhEsc(x.v.ficha['Próximo paso'] || '—') + '</td></tr>').join('') + '</tbody></table>') : '';
  const listaCampo = (campo, ico, tit) => {
    const L = fichas.filter(v => v.ficha[campo]);
    return L.length ? det(ico + ' ' + tit + ' <span style="font-weight:400;color:var(--mut)">· ' + nf(L.length) + ' fichas</span>',
      L.map(v => filaVis(v, v.ficha[campo])).join('')) : '';
  };

  // Detalle compacto de cada indicador: una fila por cliente (su mención más
  // reciente), máximo 10, con la frase recortada; el texto completo va en el tooltip.
  const ufDe = new Map(oport.map(x => [x.v, x.uf]));
  const detIndicador = (tit, vs, ks, campo) => {
    if(!vs.length) return '';
    const w = [].concat.apply([], VH_TEMAS.filter(T => ks.indexOf(T.k) >= 0).map(T => T.w));
    const porCli = {};
    vs.forEach(v => { const c = v.r.c; if(!porCli[c] || v.r.f > porCli[c].r.f) porCli[c] = v; });
    const cnt = {}; vs.forEach(v => { cnt[v.r.c] = (cnt[v.r.c] || 0) + 1; });
    const L = Object.keys(porCli).map(c => porCli[c]).sort((a, b) => (cnt[b.r.c] - cnt[a.r.c]) || (a.r.f < b.r.f ? 1 : -1));
    const MAX = 10;
    const filas = L.slice(0, MAX).map(v => {
      const full = (campo && v.ficha && v.ficha[campo]) || _vhFrase(v.txt, w);
      const corto = full.length > 110 ? full.slice(0, 107).trim() + '…' : full;
      const uf = ufDe.get(v) || 0;
      return '<tr><td style="font-weight:600;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + _vhEsc(v.r.c) + '">' + _vhEsc(v.r.c) +
        (cnt[v.r.c] > 1 ? ' <span style="color:var(--mut);font-weight:400">(' + cnt[v.r.c] + ')</span>' : '') + '</td>' +
        '<td style="white-space:nowrap;color:var(--mut)">' + _vhFecha(v.r.f) + ' · ' + _vhEjeCorto(v.r.e) + '</td>' +
        '<td title="' + _vhEsc(full) + '">' + _vhEsc(corto) + (uf ? ' <strong>· ' + nf(uf) + ' UF</strong>' : '') + '</td></tr>';
    }).join('');
    return det(tit + ' <span style="font-weight:400;color:var(--mut)">· ' + nf(L.length) + ' clientes</span>',
      '<table class="tbl" style="font-size:.6rem;width:100%"><thead><tr><th>Cliente</th><th>Última mención</th><th>Qué se dijo</th></tr></thead><tbody>' + filas + '</tbody></table>' +
      (L.length > MAX ? '<div style="font-size:.56rem;color:var(--mut);margin-top:.3rem">…y ' + nf(L.length - MAX) + ' clientes más. Pasa el mouse sobre una frase para ver el texto completo.</div>' : ''));
  };

  box.innerHTML =
    '<div style="font-size:.6rem;color:var(--mut);margin-bottom:.45rem">' + nf(V.length) + ' visitas ' + per + ' · ' + nf(conTxt.length) +
      ' con comentario · ' + nf(fichas.length) + ' fichas completadas</div>' +
    kpis + registro +
    '<div style="font-size:.58rem;font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;margin:.2rem 0 .35rem">Detalle por indicador · clic para desplegar</div>' +
    detIndicador('💼 Oportunidades comerciales', vOport, ['oport', 'licit', 'equipo'], 'Oportunidad') +
    detIndicador('⚠️ Clientes que requieren atención', vRiesgo, ['recl', 'falla'], '') +
    detIndicador('⚔️ Presencia de competencia', vComp, ['comp'], 'Competencia') +
    '<p style="font-size:.56rem;color:var(--mut);margin:.55rem 0 0;line-height:1.5">Los hallazgos se arman solos con los comentarios de ' +
    'las visitas de Eglys y Cristián (hoja <strong>VISITAS</strong>): cada comentario se clasifica por temas según sus palabras clave y se ' +
    'cuentan las visitas y clientes de cada tema. Los 3 indicadores agrupan temas: <strong>Oportunidades</strong> = cotizaciones/contratos, ' +
    'licitaciones, venta de equipos y oportunidades de fichas; <strong>Requieren atención</strong> = reclamos y equipos con fallas; <strong>Competencia</strong> = ' +
    'competencia o servicio de terceros y el campo Competencia de las fichas. En las fichas de visita sólo se leen los campos completados; el texto de la plantilla ' +
    'que quedó sin llenar no cuenta. Una visita puede caer en más de un tema. El monto en UF de las oportunidades se lee del campo ' +
    '«Oportunidad» (o «Presupuesto») cuando trae un número seguido de «UF».</p>';
}
