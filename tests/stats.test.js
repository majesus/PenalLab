const assert=require('node:assert/strict');
require('../assets/stats.js');
const S=globalThis.PenalStats;
const close=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<t, a+' != '+b);
let d=S.describe([1,2,3,4,null]);assert.equal(d.n,4);close(d.mean,2.5);close(d.sd,Math.sqrt(5/3));close(d.q1,1.75);close(d.q3,3.25);
assert.equal(S.describe([]).mean,null);
let r=S.regress([[1,2],[2,4],[3,6],[4,null]]);assert.equal(r.n,3);close(r.slope,2);close(r.intercept,0);close(r.r,1);close(r.r2,1);
assert.equal(S.regress([[1,2],[1,3]]).r,null);
let c=S.chiSquare([[10,20],[20,10],[0,0]]);close(c.chi,20/3);close(c.p,.009823274507519);close(c.v,1/3);assert.equal(c.df,1);assert.equal(c.n,60);
assert.equal(S.chiSquare([[2,0],[3,0]]),null);
// Bergsma (2013): [[10,20],[20,10]] -> phi2=1/9, phi2c=1/9-1/59, kc=rc=2-1/59 -> V=sqrt(phi2c/(1-1/59))
close(c.vCorr,Math.sqrt((1/9-1/59)/(1-1/59)));assert.ok(c.vCorr<c.v);
// Tabla grande: la corrección es despreciable
const big=S.chiSquare([[1000,2000],[1500,1400]]);assert.ok(Math.abs(big.v-big.vCorr)<1e-3);
// Independencia exacta: V corregida = 0 y V clásica = 0
const ind=S.chiSquare([[10,20],[20,40]]);close(ind.chi,0);close(ind.vCorr,0);
assert.equal(S.parseNumber('1.234','es'),1234);assert.equal(S.parseNumber('1.234.567,5','es'),1234567.5);assert.equal(S.parseNumber('12,5','es'),12.5);assert.equal(S.parseNumber('0,123','es'),0.123);assert.equal(S.parseNumber('1.5','en'),1.5);assert.ok(Number.isNaN(S.parseNumber('abc','es')));
// Inferencia para encuestas: valores de referencia de SciPy 1.18 (ttest_ind equal_var=False, f_oneway, pearsonr)
const w=S.welch([5.1,4.9,6.2,5.8,6.0,5.5],[4.2,4.8,5.0,4.4,4.9]);close(w.t,3.561541234208738,1e-9);close(w.df,8.693435613329534,1e-9);close(w.p,0.006453414454965289,1e-12);close(w.ci[0],0.33369897009082683,1e-9);close(w.ci[1],1.5129676965758407,1e-9);
const an=S.anova1([[1,2,3,4],[2,3,4,5,6],[5,6,7,8,9,10]]);close(an.F,12.461538461538462,1e-9);close(an.p,0.0011784201660156252,1e-12);assert.equal(an.df1,2);assert.equal(an.df2,12);
const pe=S.pearsonTest([1,2,3,4,5,6,7,8].map((x,i)=>[x,[2.1,3.9,6.2,7.8,10.1,12.2,13.8,16.5][i]]));close(pe.r,0.9989776683093575,1e-12);close(pe.p,2.6692080418379015e-09,1e-15);close(pe.ci[0],0.9941133052345015,1e-9);close(pe.ci[1],0.9998228106587458,1e-9);
close(S.ptTwo(0,5),1);close(S.pfUpper(0,2,10),1);assert.equal(S.welch([1,1],[2,2]),null);assert.equal(S.anova1([[1],[2,3]]),null);
console.log('Pruebas estadísticas superadas.');

/* Proporciones y comparaciones múltiples: valores de referencia de SciPy 1.18 y statsmodels 0.15 */
(function(){const P=global.PenalStats||root_ps(),near=(a,b,t,m)=>{if(Math.abs(a-b)>t*Math.max(1,Math.abs(b)))throw new Error(m+': '+a+' vs '+b)};
function root_ps(){return require('../assets/stats.js')}
const b=P.binomTest(7,20,.5);near(b.p,0.26317596435546875,1e-9,'binom p');near(b.ci[0],0.15390920478454118,1e-9,'CP lo');near(b.ci[1],0.592188534532828,1e-9,'CP hi');
near(P.ptukey(3.5,4,20),0.9050415494536981,1e-6,'ptukey');near(P.qtukey(.95,4,20),3.9582935609453846,1e-6,'qtukey 4,20');near(P.qtukey(.95,3,100),3.364572123928096,1e-6,'qtukey 3,100');near(P.ptukey(1,2,5),0.48891591956971947,1e-6,'ptukey 2,5');
const d=P.propDiff(30,100,45,120);near(d.ci[0],-0.19554612997251725,1e-9,'Newcombe lo');near(d.ci[1],0.05079838581125212,1e-9,'Newcombe hi');
console.log('Pruebas de proporciones y Tukey superadas')})();
