/* Pure statistical functions: unweighted observational units, no missing imputation. */
(function(root){
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const quantile=(a,p)=>{if(!a.length)return null;const t=[...a].sort((a,b)=>a-b),k=(t.length-1)*p,i=Math.floor(k);return t[i]+(t[Math.min(i+1,t.length-1)]-t[i])*(k-i)};
function describe(a){a=a.filter(finite);const n=a.length,m=mean(a);return{n,mean:m,median:quantile(a,.5),sd:n>1?Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(n-1)):null,min:n?Math.min(...a):null,max:n?Math.max(...a):null,q1:quantile(a,.25),q3:quantile(a,.75)}}
function regress(pairs){const a=pairs.filter(p=>finite(p[0])&&finite(p[1])),n=a.length;if(n<2)return{n,r:null,slope:null,intercept:null,r2:null};const x=mean(a.map(p=>p[0])),y=mean(a.map(p=>p[1]));let xx=0,yy=0,xy=0;for(const [u,v] of a){xx+=(u-x)**2;yy+=(v-y)**2;xy+=(u-x)*(v-y)}const r=xx&&yy?Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy))):null,slope=xx?xy/xx:null;return{n,r,slope,intercept:slope===null?null:y-slope*x,r2:r===null?null:r*r}}
function logGamma(z){const p=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];if(z<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-logGamma(1-z);z-=1;let x=.99999999999980993;for(let i=0;i<p.length;i++)x+=p[i]/(z+i+1);const t=z+p.length-.5;return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(x)}
function gammaQ(a,x){if(!(a>0)||x<0)return null;if(!x)return 1;const g=Math.exp(-x+a*Math.log(x)-logGamma(a));if(x<a+1){let ap=a,del=1/a,sum=del;for(let i=0;i<10000;i++){ap++;del*=x/ap;sum+=del;if(Math.abs(del)<Math.abs(sum)*1e-14)break}return Math.max(0,Math.min(1,1-sum*g))}let b=x+1-a,c=1/1e-300,d=1/b,h=d;for(let i=1;i<10000;i++){let an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;let del=d*c;h*=del;if(Math.abs(del-1)<1e-14)break}return Math.max(0,Math.min(1,g*h))}
/* V de Cramér corregida por sesgo (Bergsma, 2013, Journal of the Korean Statistical Society 42, 323-328). */
function cramerVCorrected(chi,n,r,k){if(!(n>1))return null;const phi2=Math.max(0,chi/n-(r-1)*(k-1)/(n-1)),rc=r-(r-1)**2/(n-1),kc=k-(k-1)**2/(n-1),d=Math.min(rc-1,kc-1);return d>0?Math.sqrt(phi2/d):null}
function chiSquare(matrix){let m=matrix.filter(r=>r.every(x=>finite(x)&&x>=0)&&r.reduce((a,b)=>a+b,0)>0);if(m.length<2||m[0].length<2)return null;let cols=m[0].map((_,i)=>m.reduce((s,r)=>s+r[i],0));const keep=cols.map((v,i)=>v>0?i:-1).filter(i=>i>=0);m=m.map(r=>keep.map(i=>r[i]));cols=keep.map(i=>cols[i]);if(cols.length<2)return null;const n=cols.reduce((a,b)=>a+b,0),df=(m.length-1)*(cols.length-1);let chi=0,small=0,verySmall=0;const expected=m.map(row=>cols.map(c=>row.reduce((a,b)=>a+b,0)*c/n));m.forEach((row,i)=>row.forEach((o,j)=>{const e=expected[i][j];chi+=(o-e)**2/e;if(e<5)small++;if(e<1)verySmall++}));return{n,chi,df,p:gammaQ(df/2,chi/2),v:Math.sqrt(chi/(n*Math.min(m.length-1,cols.length-1))),vCorr:cramerVCorrected(chi,n,m.length,cols.length),small,verySmall,expected,cells:m.length*cols.length}}
/* ---- Inferencia para muestras (microdatos de encuesta). Solo se usa en conjuntos con `survey`: ver docs/ess11.md. ---- */
function ibeta(x,a,b){if(x<=0)return 0;if(x>=1)return 1;const lb=logGamma(a+b)-logGamma(a)-logGamma(b),bt=Math.exp(lb+a*Math.log(x)+b*Math.log(1-x)),cf=(a,b,x)=>{const T=1e-300;let c=1,d=1-(a+b)*x/(a+1);if(Math.abs(d)<T)d=T;d=1/d;let h=d;for(let m=1;m<=2000;m++){const m2=2*m;let aa=m*(b-m)*x/((a-1+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<T)d=T;c=1+aa/c;if(Math.abs(c)<T)c=T;d=1/d;h*=d*c;aa=-(a+m)*(a+b+m)*x/((a+m2)*(a+1+m2));d=1+aa*d;if(Math.abs(d)<T)d=T;c=1+aa/c;if(Math.abs(c)<T)c=T;d=1/d;const dl=d*c;h*=dl;if(Math.abs(dl-1)<1e-15)break}return h};return x<(a+1)/(a+b+2)?bt*cf(a,b,x)/a:1-bt*cf(b,a,1-x)/b}
const ptTwo=(t,df)=>df>0&&Number.isFinite(t)?ibeta(df/(df+t*t),df/2,.5):null;
const pfUpper=(f,d1,d2)=>d1>0&&d2>0&&f>=0&&Number.isFinite(f)?ibeta(d2/(d2+d1*f),d2/2,d1/2):null;
function tCritical(df,conf=.95){let lo=0,hi=1e3;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(ptTwo(m,df)>1-conf)lo=m;else hi=m}return(lo+hi)/2}
const varSample=a=>{const m=mean(a);return a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1)};
function welch(a,b){a=a.filter(finite);b=b.filter(finite);const n1=a.length,n2=b.length;if(n1<2||n2<2)return null;const m1=mean(a),m2=mean(b),v1=varSample(a),v2=varSample(b),se=Math.sqrt(v1/n1+v2/n2);if(!se)return null;const t=(m1-m2)/se,df=se**4/((v1/n1)**2/(n1-1)+(v2/n2)**2/(n2-1)),tc=tCritical(df),sp=Math.sqrt(((n1-1)*v1+(n2-1)*v2)/(n1+n2-2)),d=sp?(m1-m2)/sp:null,g=d===null?null:d*(1-3/(4*(n1+n2)-9)),sed=d===null?null:Math.sqrt((n1+n2)/(n1*n2)+d*d/(2*(n1+n2)));return{n1,n2,m1,m2,sd1:Math.sqrt(v1),sd2:Math.sqrt(v2),diff:m1-m2,t,df,p:ptTwo(t,df),ci:[m1-m2-tc*se,m1-m2+tc*se],d,g,dCi:d===null?null:[d-1.959963984540054*sed,d+1.959963984540054*sed]}}
function anova1(groups){groups=groups.map(g=>g.filter(finite)).filter(g=>g.length>0);const k=groups.length,n=groups.map(g=>g.length),N=n.reduce((a,b)=>a+b,0);if(k<2||N-k<1||groups.some(g=>g.length<2))return null;const m=groups.map(mean),v=groups.map(varSample),gm=groups.flat().reduce((a,b)=>a+b,0)/N,ssb=groups.reduce((s,g,i)=>s+n[i]*(m[i]-gm)**2,0),ssw=groups.reduce((s,g,i)=>s+(n[i]-1)*v[i],0),df1=k-1,df2=N-k,msw=ssw/df2,F=ssb/df1/msw,W=n.map((x,i)=>x/v[i]),Ws=W.reduce((a,b)=>a+b,0),mw=W.reduce((s,w,i)=>s+w*m[i],0)/Ws,A=W.reduce((s,w,i)=>s+w*(m[i]-mw)**2,0)/df1,lam=W.reduce((s,w,i)=>s+(1-w/Ws)**2/(n[i]-1),0),Fw=A/(1+2*(k-2)/(k*k-1)*lam),df2w=(k*k-1)/(3*lam),sst=ssb+ssw;return{k,n,N,means:m,sds:v.map(Math.sqrt),ssb,ssw,msw,F,df1,df2,p:pfUpper(F,df1,df2),eta2:ssb/sst,omega2:Math.max(0,(ssb-df1*msw)/(sst+msw)),Fw,df2w,pw:pfUpper(Fw,df1,df2w)}}
function pairwiseBonferroni(groups,labels){const a=anova1(groups);if(!a)return null;const out=[],m=a.k*(a.k-1)/2;for(let i=0;i<a.k;i++)for(let j=i+1;j<a.k;j++){const se=Math.sqrt(a.msw*(1/a.n[i]+1/a.n[j])),t=(a.means[i]-a.means[j])/se,raw=ptTwo(t,a.df2);out.push({a:labels[i],b:labels[j],diff:a.means[i]-a.means[j],t,p:Math.min(1,raw*m)})}return out}
function pearsonTest(pairs){const f=regress(pairs),n=f.n;if(n<3||f.r===null)return{...f,t:null,df:n-2,p:null,ci:null};const r=f.r,t=r*Math.sqrt((n-2)/(1-r*r)),z=Math.atanh(r),se=1/Math.sqrt(n-3);return{...f,t,df:n-2,p:Math.abs(r)===1?0:ptTwo(t,n-2),ci:[Math.tanh(z-1.959963984540054*se),Math.tanh(z+1.959963984540054*se)]}}
/* CSV numbers. 'es' (separador ';', convención es-ES/INE/write.csv2): punto de millares y coma decimal. 'en': punto decimal. */
function parseNumber(v,locale){let t=String(v??'').trim().replace(/\u00a0| /g,'');if(locale==='es'){if(/^[-+]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t))t=t.replace(/\./g,'');t=t.replace(',','.');}return t===''?NaN:Number(t)}

/* ---- Proporciones y comparaciones múltiples ---- */
function erfc(x){const z=Math.abs(x);let r;if(z<3){let t=z,sum=z;const z2=z*z;for(let i=1;i<200;i++){t*=-z2/i;const d=t/(2*i+1);sum+=d;if(Math.abs(d)<1e-17*Math.abs(sum))break}r=1-2/Math.sqrt(Math.PI)*sum}else{let f=0;for(let k=60;k>=1;k--)f=k/2/(z+f);r=Math.exp(-z*z)/Math.sqrt(Math.PI)/(z+f)}return x>=0?r:2-r}
const pnorm=x=>.5*erfc(-x/Math.SQRT2);
function betaInv(p,a,b){let lo=0,hi=1;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(ibeta(m,a,b)<p)lo=m;else hi=m}return(lo+hi)/2}
function logChoose(n,k){return logGamma(n+1)-logGamma(k+1)-logGamma(n-k+1)}
function dbinom(k,n,p){if(p<=0)return k===0?1:0;if(p>=1)return k===n?1:0;return Math.exp(logChoose(n,k)+k*Math.log(p)+(n-k)*Math.log(1-p))}
function normQuantile(p){let lo=-10,hi=10;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(pnorm(m)<p)lo=m;else hi=m}return(lo+hi)/2}
function clopperPearson(k,n,conf=.95){const a=1-conf;return[k===0?0:betaInv(a/2,k,n-k+1),k===n?1:betaInv(1-a/2,k+1,n-k)]}
function wilson(k,n,conf=.95){const z=normQuantile(1-(1-conf)/2),ph=k/n,d=1+z*z/n,c=ph+z*z/(2*n),h=z*Math.sqrt(ph*(1-ph)/n+z*z/(4*n*n));return[(c-h)/d,(c+h)/d]}
/* Prueba binomial exacta bilateral (método de R: suma de probabilidades <= la observada, tolerancia relativa 1e-7) con IC de Clopper-Pearson. */
function binomTest(k,n,p0=.5){if(!(n>0)||k<0||k>n||!(p0>0&&p0<1))return null;const d=dbinom(k,n,p0),tol=d*(1+1e-7);let p=0;for(let i=0;i<=n;i++){const x=dbinom(i,n,p0);if(x<=tol)p+=x}return{k,n,est:k/n,p0,p:Math.min(1,p),ci:clopperPearson(k,n),wilson:wilson(k,n)}}
/* Diferencia de dos proporciones independientes: IC de Newcombe (1998, método 10, Wilson), z de dos proporciones con varianza conjunta. */
function propDiff(k1,n1,k2,n2,conf=.95){if(!(n1>0&&n2>0))return null;const p1=k1/n1,p2=k2/n2,[l1,u1]=wilson(k1,n1,conf),[l2,u2]=wilson(k2,n2,conf),pp=(k1+k2)/(n1+n2),se=Math.sqrt(pp*(1-pp)*(1/n1+1/n2)),zs=se>0?(p1-p2)/se:null;return{p1,p2,diff:p1-p2,ci:[p1-p2-Math.sqrt((p1-l1)**2+(u2-p2)**2),p1-p2+Math.sqrt((u1-p1)**2+(p2-l2)**2)],z:zs,p:zs===null?null:erfc(Math.abs(zs)/Math.SQRT2)}}
/* Rango studentizado: CDF por cuadratura de Gauss-Legendre doble (verificada frente a SciPy en tests). */
const GL=(()=>{const n=48,x=[],w=[];for(let i=0;i<n;i++){let z=Math.cos(Math.PI*(i+.75)/(n+.5)),pp;for(let it=0;it<100;it++){let p1=1,p2=0;for(let j=1;j<=n;j++){const p3=p2;p2=p1;p1=((2*j-1)*z*p2-(j-1)*p3)/j}pp=n*(z*p1-p2)/(z*z-1);const z1=z;z=z1-p1/pp;if(Math.abs(z-z1)<1e-15)break}x.push(z);w.push(2/((1-z*z)*pp*pp))}return{x,w}})();
function gl(f,a,b,parts){let s=0;const h=(b-a)/parts;for(let q=0;q<parts;q++){const c=a+h*(q+.5);for(let i=0;i<GL.x.length;i++)s+=GL.w[i]*f(c+h/2*GL.x[i])*h/2}return s}
function ptukey(q,k,df){if(!(q>0))return 0;const W=w=>k*gl(z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*Math.pow(Math.max(0,pnorm(z)-pnorm(z-w)),k-1),-9,9,6),lc=df/2*Math.log(df/2)-logGamma(df/2)+Math.log(2),top=Math.min(1+12/Math.sqrt(2*df)+(df<10?4:0),8);return Math.min(1,gl(s=>Math.exp(lc+(df-1)*Math.log(s)-df*s*s/2)*W(q*s),1e-12,top,10))}
function qtukey(p,k,df){let lo=0,hi=1;while(ptukey(hi,k,df)<p&&hi<1e3)hi*=2;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(ptukey(m,k,df)<p)lo=m;else hi=m}return(lo+hi)/2}
/* Comparaciones por pares con varianza conjunta: Tukey HSD (Tukey-Kramer) y Bonferroni, ambas con IC 95 % simultáneo. */
function pairwiseAll(groups,labels){const a=anova1(groups);if(!a)return null;const m=a.k*(a.k-1)/2,qc=qtukey(.95,a.k,a.df2),tb=tCritical(a.df2,1-.05/m),out=[];for(let i=0;i<a.k;i++)for(let j=i+1;j<a.k;j++){const se=Math.sqrt(a.msw*(1/a.n[i]+1/a.n[j])),diff=a.means[i]-a.means[j],t=diff/se;out.push({a:labels[i],b:labels[j],na:a.n[i],nb:a.n[j],diff,se,t,pBonf:Math.min(1,ptTwo(t,a.df2)*m),ciBonf:[diff-tb*se,diff+tb*se],pTukey:Math.min(1,Math.max(0,1-ptukey(Math.abs(t)*Math.SQRT2,a.k,a.df2))),ciTukey:[diff-qc/Math.SQRT2*se,diff+qc/Math.SQRT2*se]})}return out}

/* ---- Tablas 2x2xK: Mantel-Haenszel, Breslow-Day (Tarone) y razon de tasas ----
   Cada estrato es [a,b,c,d]: a = expuestos con suceso, b = expuestos sin suceso,
   c = no expuestos con suceso, d = no expuestos sin suceso. */
const pChi=(x,df)=>x>=0&&df>0?gammaQ(df/2,x/2):null;
function stratify(tabs){return tabs.filter(t=>t.length===4&&t.every(v=>finite(v)&&v>=0)).map(t=>({a:t[0],b:t[1],c:t[2],d:t[3],n1:t[0]+t[1],n0:t[2]+t[3],m1:t[0]+t[2],m0:t[1]+t[3],N:t[0]+t[1]+t[2]+t[3]})).filter(t=>t.N>1)}
function oddsStratum(t){const z=(t.a===0||t.b===0||t.c===0||t.d===0)?0.5:0,a=t.a+z,b=t.b+z,c=t.c+z,d=t.d+z,or=a*d/(b*c),se=Math.sqrt(1/a+1/b+1/c+1/d);return{or,lo:Math.exp(Math.log(or)-1.959963984540054*se),hi:Math.exp(Math.log(or)+1.959963984540054*se),corrected:z>0}}
function riskStratum(t){const z=(t.a===0||t.c===0)?0.5:0,a=t.a+z,c=t.c+z,r1=a/(t.n1+z),r0=c/(t.n0+z),rr=r1/r0,se=Math.sqrt(1/a-1/(t.n1+z)+1/c-1/(t.n0+z));return{rr,lo:Math.exp(Math.log(rr)-1.959963984540054*se),hi:Math.exp(Math.log(rr)+1.959963984540054*se),corrected:z>0}}
function mantelHaenszel(tabs){const T=stratify(tabs),K=T.length;if(K<1)return null;
 let R=0,Sx=0,PR=0,PS=0,QR=0,QS=0,dA=0,vA=0,rrN=0,rrD=0,rrV=0;
 for(const t of T){const P=(t.a+t.d)/t.N,Q=(t.b+t.c)/t.N,r=t.a*t.d/t.N,s=t.b*t.c/t.N;R+=r;Sx+=s;PR+=P*r;PS+=P*s;QR+=Q*r;QS+=Q*s;
  const e=t.n1*t.m1/t.N;dA+=t.a-e;vA+=t.n1*t.n0*t.m1*t.m0/(t.N*t.N*(t.N-1));
  rrN+=t.a*t.n0/t.N;rrD+=t.c*t.n1/t.N}
 for(const t of T)rrV+=(t.n1*t.n0*t.m1-t.a*t.c*t.N)/(t.N*t.N);
 const z=1.959963984540054,out={K,strata:T.map(t=>({...oddsStratum(t),...riskStratum(t),a:t.a,b:t.b,c:t.c,d:t.d}))};
 if(R>0&&Sx>0){const or=R/Sx,se=Math.sqrt(PR/(2*R*R)+(PS+QR)/(2*R*Sx)+QS/(2*Sx*Sx));out.or=or;out.orCI=[Math.exp(Math.log(or)-z*se),Math.exp(Math.log(or)+z*se)]}
 if(rrN>0&&rrD>0){const rr=rrN/rrD,se=Math.sqrt(rrV/(rrN*rrD));out.rr=rr;out.rrCI=[Math.exp(Math.log(rr)-z*se),Math.exp(Math.log(rr)+z*se)]}
 const yc=Math.abs(dA)>=.5?.5:0,cm=Math.pow(Math.abs(dA)-yc,2)/vA;out.cmh={stat:cm,df:1,p:pChi(cm,1),statSinCorreccion:dA*dA/vA,pSinCorreccion:pChi(dA*dA/vA,1)};
 if(out.or!==undefined&&K>1){let bd=0,sv=0,sa=0,used=0;
  for(const t of T){const lo=Math.max(0,t.n1-t.m0),hi=Math.min(t.n1,t.m1);if(lo===hi){continue}
   const qa=1-out.or,qb=t.N-t.n1-t.m1+out.or*(t.n1+t.m1),qc=-out.or*t.n1*t.m1;let e;
   if(Math.abs(qa)<1e-12)e=-qc/qb;else{const disc=Math.sqrt(qb*qb-4*qa*qc),x1=(-qb+disc)/(2*qa),x2=(-qb-disc)/(2*qa);e=(x1>=lo-1e-9&&x1<=hi+1e-9)?x1:x2}
   const v=1/(1/e+1/(t.n1-e)+1/(t.m1-e)+1/(t.N-t.n1-t.m1+e));bd+=Math.pow(t.a-e,2)/v;sa+=t.a-e;sv+=v;used++}
  if(used>1){const tar=bd-sa*sa/sv;out.breslowDay={stat:bd,df:used-1,p:pChi(bd,used-1),tarone:tar,pTarone:pChi(tar,used-1)}}}
 return out}

/* Estimación con diseño muestral complejo (media ponderada o proporción).
 * rows: objetos con y (numérica, finita), w (peso > 0), h (estrato), c (conglomerado).
 * Varianza del total linealizado «with replacement» entre conglomerados dentro de cada estrato (estimador de Taylor
 * de último conglomerado, el de survey::svydesign(ids=~psu, strata=~stratum, weights=~anweight, nest=TRUE)).
 * Las filas sin y (valor perdido) con peso válido siguen definiendo conglomerados y estratos (como survey::svymean(na.rm = TRUE), que
 * conserva la estructura del diseño), pero no entran en la media. Estratos con un solo conglomerado: aportan 0 (equivale a survey.lonely.psu = "remove"); se informa su número.
 * gl de diseño = conglomerados − estratos (de los estratos con ≥ 2 conglomerados). deff: varianza de diseño
 * frente a la de la media muestral sin ponderar s²/n. */
function designEstimate(rows){
  const all=rows.filter(r=>finite(r.w)&&r.w>0),a=all.filter(r=>finite(r.y)),n=a.length;if(n<2)return null;
  let sw=0,swy=0;for(const r of a){sw+=r.w;swy+=r.w*r.y}
  const m=swy/sw,strata=new Map;
  for(const r of all){let st=strata.get(r.h);if(!st){st=new Map;strata.set(r.h,st)}if(!st.has(r.c))st.set(r.c,0)}
  for(const r of a){const st=strata.get(r.h);st.set(r.c,st.get(r.c)+r.w*(r.y-m))}
  let v=0,nPsu=0,nStr=0,lonely=0,nPsuAll=0;
  for(const st of strata.values()){const z=[...st.values()],k=z.length;nPsuAll+=k;if(k<2){lonely++;continue}
    const zb=z.reduce((x,y)=>x+y,0)/k;v+=k/(k-1)*z.reduce((s,x)=>s+(x-zb)*(x-zb),0);nPsu+=k;nStr++}
  const var_=v/(sw*sw),se=Math.sqrt(var_),df=nPsu-nStr;
  const y=a.map(r=>r.y),my=y.reduce((s,x)=>s+x,0)/n,s2=y.reduce((s,x)=>s+(x-my)*(x-my),0)/(n-1),varSrs=s2/n;
  const t=df>=1?tCritical(df):1.959964,ci=[m-t*se,m+t*se],deff=varSrs>0?var_/varSrs:null;
  return{n,mean:m,se,df:df>=1?df:null,ci,deff,neff:deff>0?n/deff:null,sumW:sw,nPsu:nPsuAll,nStrata:strata.size,lonely,t}}
root.PenalStats={designEstimate,mantelHaenszel,oddsStratum,riskStratum,pChi,binomTest,clopperPearson,wilson,propDiff,pnorm,ptukey,qtukey,pairwiseAll,finite,mean,quantile,describe,regress,chiSquare,parseNumber,ibeta,ptTwo,pfUpper,tCritical,welch,anova1,pairwiseBonferroni,pearsonTest};
})(typeof window==='undefined'?globalThis:window);
