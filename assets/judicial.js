/* Recuentos administrativos independientes por fase; sin denominadores derivados. */
(function(root){
  'use strict';
  const columns=[
    ['Suspected person','Reporting country','Sospechosos nacionales'],
    ['Suspected person','Foreign country','Sospechosos extranjeros'],
    ['Convicted person','Reporting country','Condenados nacionales'],
    ['Convicted person','Foreign country','Condenados extranjeros']
  ];
  const columnOf=r=>columns.findIndex(([phase,ctz])=>r.situacion===phase&&r.ciudadania===ctz);
  const isCell=r=>columnOf(r)>=0;
  function collect(rows){
    const groups=new Map();
    for(const r of rows){
      const i=columnOf(r);
      if(i<0)continue;
      const key=JSON.stringify([r.pais,r.anio]);
      if(!groups.has(key))groups.set(key,{pais:r.pais,anio:r.anio,cells:Array(columns.length).fill(null)});
      const group=groups.get(key);
      if(group.cells[i]!==null)throw new Error('Clave país–año–fase–ciudadanía duplicada.');
      if(r.valor!=null&&(!Number.isSafeInteger(r.valor)||r.valor<0))throw new Error('La fuente contiene un recuento no válido.');
      group.cells[i]={value:r.valor??null,flag:r.flag??''};
    }
    return [...groups.values()].sort((a,b)=>b.anio-a.anio||String(a.pais).localeCompare(String(b.pais),'es'));
  }
  root.PenalJudicial={columns,isCell,collect};
})(typeof module==='object'&&module.exports?module.exports:globalThis);
