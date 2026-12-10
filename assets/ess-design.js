/* ESS11: diseño por país y dominio, Taylor con reemplazo y F de Rao–Scott.
 * La referencia externa es R survey (véase tests/ess_survey_reference.R).
 */
(function(root,factory){
  if(typeof module==='object'&&module.exports){require('./stats.js');module.exports=factory(globalThis.PenalStats)}
  else root.PenalESS=factory(root.PenalStats);
})(typeof window==='undefined'?globalThis:window,function(S){
  'use strict';
  const num=Number.isFinite, cat=x=>x!==null&&x!==undefined&&x!=='', sum=a=>a.reduce((s,v)=>s+v,0);
  const design=(rows)=>{
    const groups=new Map();
    for(let i=0;i<rows.length;i++){
      const r=rows[i];
      if(!(num(r.anweight)&&r.anweight>0&&[r.pais,r.stratum,r.psu].every(cat)))throw Error('El diseño contiene pesos o identificadores no válidos.');
      const h=JSON.stringify([r.pais,r.stratum]), c=r.psu;
      if(!groups.has(h))groups.set(h,new Map());
      const g=groups.get(h);
      if(!g.has(c))g.set(c,[]);
      g.get(c).push(i);
    }
    const sizes=[...groups.values()].map(g=>g.size);
    return {rows,groups,df:sum(sizes)-sizes.length,lonely:sizes.filter(n=>n<2).length};
  };
  function taylor(d,ok,dim,score){
    const V=Array.from({length:dim},()=>Array(dim).fill(0));
    let supportDf=0,supportPsu=0;
    for(const g of d.groups.values()){
      const totals=[],k=g.size;let contributing=0;
      for(const ix of g.values()){
        const z=Array(dim).fill(0);let present=false;
        for(const i of ix)if(ok[i]){present=true;score(i,z)}
        contributing+=Number(present);totals.push(z);
      }
      supportPsu+=contributing;supportDf+=Math.max(0,contributing-1);
      if(k<2)continue;
      const avg=V.map((_,j)=>sum(totals.map(a=>a[j]))/k);
      for(const z of totals)for(let j=0;j<dim;j++)for(let l=0;l<=j;l++)V[j][l]+=k/(k-1)*(z[j]-avg[j])*(z[l]-avg[l]);
    }
    for(let j=0;j<dim;j++)for(let l=0;l<j;l++)V[l][j]=V[j][l];
    return {V,supportDf,supportPsu};
  }
  function mean(rows){
    const d=design(rows),w=rows.map(r=>r.anweight),ok=rows.map(r=>r.dominio===1&&num(r.valor));
    let n=0,sw=0,sy=0;
    rows.forEach((r,i)=>{if(ok[i]){n++;sw+=w[i];sy+=w[i]*r.valor}});
    if(!n)return null;
    const m=sy/sw, {V,supportDf,supportPsu}=taylor(d,ok,1,(i,z)=>{z[0]+=w[i]*(rows[i].valor-m)/sw});
    const se=Math.sqrt(V[0][0]);
    const reason=d.lonely?'El diseño original contiene estratos con una sola PSU.':supportDf<1?'El dominio no aporta suficientes conglomerados dentro de estrato.':!(se>0&&num(se))?'No hay varianza positiva estimable.':null;
    const c=reason?null:S.tCritical(d.df)*se;
    return {m,n,df:d.df,supportDf,supportPsu,se:reason?null:se,ci:reason?null:[m-c,m+c],reason};
  }
  // Resuelve AX=B con pivoteo; las dos matrices son de rango (filas−1)(columnas−1).
  function solve(A,B){
    const k=A.length,m=A.map((a,i)=>[...a,...B[i]]),scale=Math.max(...A.flat().map(Math.abs));
    for(let j=0;j<k;j++){
      let i=j;for(let l=j+1;l<k;l++)if(Math.abs(m[l][j])>Math.abs(m[i][j]))i=l;
      if(Math.abs(m[i][j])<=scale*1e-12)throw Error('Corrección de diseño singular.');
      [m[j],m[i]]=[m[i],m[j]];const q=m[j][j];
      for(let v=j;v<2*k;v++)m[j][v]/=q;
      for(let l=0;l<k;l++)if(l!==j){const t=m[l][j];for(let v=j;v<2*k;v++)m[l][v]-=t*m[j][v]}
    }
    return m.map(a=>a.slice(k));
  }
  function cross(rows){
    const d=design(rows),ok=rows.map(r=>r.dominio===1&&cat(r.x)&&cat(r.y));
    const a=[...new Set(rows.filter((_,i)=>ok[i]).map(r=>r.x))].sort();
    const b=[...new Set(rows.filter((_,i)=>ok[i]).map(r=>r.y))].sort(),nc=b.length,k=a.length*nc;
    if(a.length<2||nc<2||k>64)throw Error('Seleccione dos variables con al menos dos categorías observadas y hasta 64 celdas.');
    const ix=rows.map((r,i)=>ok[i]?a.indexOf(r.x)*nc+b.indexOf(r.y):-1),q=(a.length-1)*(nc-1);
    const counts=Array(k).fill(0),wt=Array(k).fill(0),units=Array.from({length:k},()=>new Set());
    let n=0,sw=0;
    rows.forEach((r,i)=>{if(ok[i]){const j=ix[i];n++;sw+=r.anweight;wt[j]+=r.anweight;counts[j]++;units[j].add(JSON.stringify([r.pais,r.stratum,r.psu]))}});
    const p=wt.map(w=>w/sw),rm=a.map((_,i)=>sum(p.slice(i*nc,(i+1)*nc))),cm=b.map((_,j)=>sum(a.map((_,i)=>p[i*nc+j])));
    const cells=a.map((_,i)=>b.map((_,j)=>({n:counts[i*nc+j],psu:units[i*nc+j].size,prop:p[i*nc+j],rowProp:p[i*nc+j]/rm[i]})));
    const descriptive={cells,a,b,n,df:d.df};
    const no=reason=>({...descriptive,reason});
    if(d.lonely)return no('El diseño original contiene estratos con una sola PSU.');
    if(n<30||counts.some(v=>v<5)||units.some(x=>x.size<2))return no('Base insuficiente: hacen falta 30 pares, cinco observaciones y dos PSU en cada celda.');
    if(d.df<q)return no('Grados de libertad de diseño insuficientes.');
    const {V,supportDf}=taylor(d,ok,k,(i,z)=>{const w=rows[i].anweight/sw;for(let j=0;j<k;j++)z[j]+=w*(Number(ix[i]===j)-p[j])});
    if(supportDf<q)return no('Grados de libertad de soporte insuficientes en el dominio.');
    const C=[];
    for(let i=1;i<a.length;i++)for(let j=1;j<nc;j++){const c=Array(k).fill(0);c[0]=1;c[j]=-1;c[i*nc]=-1;c[i*nc+j]=1;C.push(c)}
    const B=C.map(c=>c.map((v,i)=>v/p[i])), D=C.map(c=>B.map(f=>sum(c.map((v,i)=>v*f[i]))/n));
    const U=B.map(c=>B.map(f=>sum(c.map((v,i)=>v*sum(f.map((z,j)=>z*V[i][j]))))));
    let delta;
    try{delta=solve(D,U)}catch(e){return no(e.message)}
    const tr=sum(delta.map((v,i)=>v[i])),tr2=sum(delta.map((v,i)=>sum(v.map((x,j)=>x*delta[j][i]))));
    if(!(tr>0&&tr2>0&&num(tr)&&num(tr2)))return no('Corrección Rao–Scott no estimable.');
    const X2=sum(p.map((v,i)=>{const e=rm[Math.floor(i/nc)]*cm[i%nc];return n*(v-e)**2/e}));
    const F=X2/tr,df1=tr**2/tr2,df2=df1*d.df,pval=S.pfUpper(F,df1,df2),ps=S.pfUpper(F,df1,df1*supportDf);
    if(!(num(pval)&&num(ps)))return no('Contraste no estimable.');
    return {...descriptive,F,df1,df2,p:pval,supportDf,pSupport:ps,reason:null};
  }
  return {mean,cross};
});
