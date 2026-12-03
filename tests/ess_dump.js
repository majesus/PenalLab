// Vuelca los resultados del motor de PenalLab sobre ESS11 para contrastarlos con SciPy/statsmodels (ess_crosscheck.py).
const fs=require('fs');require('../assets/stats.js');const S=globalThis.PenalStats;
const ds=JSON.parse(fs.readFileSync(__dirname+'/../data/processed/catalog.json','utf8')).find(d=>d.id==='ess11_es');
const grp=(x,y)=>{const m=new Map();for(const r of ds.rows)if(r[x]!=null&&S.finite(r[y])){if(!m.has(r[x]))m.set(r[x],[]);m.get(r[x]).push(r[y])}return m};
const out={welch:[],anova:[],chi:[],pearson:[],binom:[],tukey:[],pdiff:[]};
for(const y of ['likrisk','happy','netustm','health']){const g=grp('sexo',y),w=S.welch(g.get('Hombre'),g.get('Mujer'));out.welch.push({x:'sexo',y,a:'Hombre',b:'Mujer',...w})}
for(const [x,y] of [['edad_t','i_fun'],['estudios','netustm'],['laboral','stflife'],['habitat','ppltrst'],['edad_t','v_con']]){const g=grp(x,y),keys=[...g.keys()].sort(),a=S.anova1(keys.map(k=>g.get(k))),pw=S.pairwiseBonferroni(keys.map(k=>g.get(k)),keys);out.anova.push({x,y,keys,...a,pairs:pw})}
for(const [x,y] of [['sexo','fuma'],['estudios','ingresos'],['edad_t','laboral'],['habitat','netdia']]){const lv=k=>[...new Set(ds.rows.map(r=>r[k]).filter(v=>v!=null))].sort(),a=lv(x),b=lv(y);const m=a.map(i=>b.map(j=>ds.rows.filter(r=>r[x]===i&&r[y]===j).length));const c=S.chiSquare(m);out.chi.push({x,y,rows:a,cols:b,m,chi:c.chi,df:c.df,p:c.p,v:c.v,vCorr:c.vCorr})}
for(const [x,y] of [['edad','netustm'],['ppltrst','happy'],['edad','health'],['lrscale','polintr'],['stflife','happy']])out.pearson.push({x,y,...S.pearsonTest(ds.rows.map(r=>[r[x],r[y]]))});
for(const [x,l] of [['fuma','No'],['sexo','Mujer'],['laboral',null]]){const L=[...new Set(ds.rows.map(r=>r[x]).filter(v=>v!=null))].sort();if(L.length!==2)continue;const k=ds.rows.filter(r=>r[x]===(l||L[0])).length,n=ds.rows.filter(r=>r[x]!=null).length;for(const p0 of [.5,.3])out.binom.push({x,k,n,p0,...S.binomTest(k,n,p0)})}
for(const [x,y] of [['edad_t','i_fun'],['estudios','netustm'],['laboral','stflife']]){const g=grp(x,y),keys=[...g.keys()].sort();out.tukey.push({x,y,keys,pairs:S.pairwiseAll(keys.map(k=>g.get(k)),keys)})}
{const g=x=>ds.rows.filter(r=>r.sexo===x&&r.fuma!=null),h=g('Hombre'),m=g('Mujer'),k1=h.filter(r=>r.fuma==='Sí').length,k2=m.filter(r=>r.fuma==='Sí').length;out.pdiff.push({k1,n1:h.length,k2,n2:m.length,...S.propDiff(k1,h.length,k2,m.length)})}
console.log(JSON.stringify(out));
