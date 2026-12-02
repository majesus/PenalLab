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
console.log('Pruebas estadísticas superadas.');
