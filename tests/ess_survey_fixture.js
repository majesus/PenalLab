/* node tests/ess_survey_fixture.js [temporary output directory for the R checks] */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const T=require('../assets/ess-design');
global.window={PENAL_DATA:[]};require('../data/processed/ess11_europa.js');
const {cols,levels,data}=window.PENAL_DATA[0];
const real=data.map(r=>Object.fromEntries(cols.map((k,i)=>[k,levels[k]?(levels[k][r[i]]??null):r[i]])));
const core=r=>({pais:r.pais,stratum:r.stratum,psu:r.psu,anweight:r.anweight});
const frame=(countries,domain,values)=>real.filter(r=>countries.includes(r.pais)).map(r=>({...core(r),dominio:Number(domain(r)),...values(r)}));
const all=()=>true, xy=(x,y)=>r=>({x:r[x],y:r[y]}), val=k=>r=>({valor:r[k]});
const syn=(values, dom, psu=[1,2,3],countries=['ES','ES','ES'])=>values.map((valor,i)=>({valor,dominio:dom[i],pais:countries[i]??'ES',stratum:1,psu:psu[i],anweight:1}));
const fixtures={
  de_cross:['cross',frame(['DE'],all,xy('sexo','fuma'))],
  es_cross_multilevel:['cross',frame(['ES'],all,xy('estudios','fuma'))],
  es_cross_domain:['cross',frame(['ES'],r=>r.edad>=30,xy('estudios','fuma'))],
  es_de_pooled_cross:['cross',frame(['ES','DE'],r=>r.edad>=30,xy('sexo','fuma'))],
  es_mean:['mean',frame(['ES'],all,val('i_fun'))],
  es_mean_domain:['mean',frame(['ES'],r=>r.edad_t==='15-29',val('v_ape'))],
  france_mean_domain:['mean',frame(['FR'],r=>r.sexo==='Mujer',val('stflife'))],
  multi_mean:['mean',frame(['ES','FR','DE'],r=>r.estudios==='Superiores',val('stflife'))],
  synthetic_domain:['mean',syn([1,5,9],[1,1,0])],
  synthetic_country_keys:['mean',syn([1,3,7,9],[1,1,1,1],[1,2,1,2],['ES','ES','FR','FR'])]
};
const dir=process.argv[2];if(dir)fs.mkdirSync(dir,{recursive:true});
const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
function save(name,rows){
  const keys=Object.keys(rows[0]);fs.writeFileSync(path.join(dir,name+'.csv'),keys.map(quote).join(',')+'\n'+rows.map(r=>keys.map(k=>quote(r[k])).join(',')).join('\n')+'\n');
}
const results=[];
for(const [id,[kind,rows]] of Object.entries(fixtures)){
  const r=T[kind](rows);
  assert.ok(r&&!r.reason,id+': '+r?.reason);
  if(kind==='cross'){
    assert.ok(r.p>=0&&r.p<=1);
    const weighted=r.cells.flat().reduce((a,c)=>a+c.prop,0);
    assert.ok(Math.abs(weighted-1)<1e-12);
    r.cells.forEach(row=>assert.ok(Math.abs(row.reduce((a,c)=>a+c.rowProp,0)-1)<1e-12));
  }
  if(id==='de_cross'){
    assert.equal(r.n,2418);
    assert.ok(Math.abs(r.F-3.1646884904)<1e-8);
    assert.ok(Math.abs(r.p-.07588621)<1e-7);
    assert.ok(Math.abs(r.cells[r.a.indexOf('Hombre')][r.b.indexOf('Sí')].rowProp-.291827)<1e-6);
  }
  if(id==='synthetic_domain'){assert.equal(r.m,3);assert.equal(r.df,2);assert.equal(r.supportDf,1);assert.ok(Math.abs(r.se-Math.sqrt(3))<1e-12);}
  if(id==='synthetic_country_keys')assert.equal(r.df,2);
  if(dir){save(id,rows);results.push({id,kind,n:r.n,m:r.m??null,se:r.se??null,lo:r.ci?.[0]??null,hi:r.ci?.[1]??null,F:r.F??null,df:r.df,df1:r.df1??null,df2:r.df2??null,p:r.p??null,supportDf:r.supportDf,pSupport:r.pSupport??null});
   if(kind==='cross')save(id+'_cells',r.a.flatMap((x,i)=>r.b.map((y,j)=>({x,y,n:r.cells[i][j].n,pct:r.cells[i][j].rowProp}))));
  }
}
let small=T.mean(syn([8,6,9,10],[1,1,0,0],[1,1,2,3]));assert.equal(small.m,7);assert.equal(small.se,null);assert.equal(small.ci,null);
const mixed=syn([1,3,9,9],[1,1,1,1],[1,2,1,1],['ES','ES','FR','FR']);
small=T.mean(mixed);assert.equal(small.m,5.5);assert.equal(small.ci,null);assert.equal(T.mean(mixed.filter(r=>r.pais==='ES')).m,2);
assert.equal(T.mean(syn([3,3,3],[1,1,1])).ci,null);
assert.equal(T.mean(syn([1,2,3],[0,0,0])),null);
assert.throws(()=>T.mean(syn([1,2,3],[1,1,1]).map((r,i)=>({...r,anweight:i===0?0:1}))),/pesos/);
const rare=fixtures.de_cross[1].slice(0,40);
const few=T.cross(rare);assert.ok(few.reason);assert.equal(few.p,undefined);
if(dir)save('reference_expected',results);
console.log('ESS: '+Object.keys(fixtures).length+' escenarios válidos y guardas de soporte verificadas en JS.');
