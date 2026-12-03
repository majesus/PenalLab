/* Gráficos SVG de PenalLab: funciones puras que devuelven {content, w, h}. Sin dependencias; se pueden probar en Node.
 * Convenciones: tipografía de la página, rejilla discreta, ejes con valores «redondos», etiquetas completas con elipsis
 * solo cuando no caben, y un título accesible por marca. El SVG exportado es autónomo (fuente y colores en atributos). */
(function(root){
const FONT='Inter,"Segoe UI",Helvetica,Arial,sans-serif',INK='#1A1A1A',MUTED='#5d5d5d',GRID='#e9e4d9',AXIS='#bdb6a6',BLUE='#3F4A5A',RED='#C8102E',PALE='#F5F0E8',BAND='#F5F0E8';
const GOLD='#D69E2E',PALETTE=['#3F4A5A','#D69E2E','#1A1A1A','#7A8B99','#A8742A','#5C6B3A','#8B8172','#4F6D7A'];
const spainLegend=(items,extra=[])=>[...(items.some(i=>i.hl)?[[RED,'España']]:[]),...extra];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=new Intl.NumberFormat('es-ES',{maximumFractionDigits:2,useGrouping:'always'});
const wrap=(s,px,size=11,max=2)=>{const m=Math.max(6,Math.floor(px/(size*.56))),ls=[''];for(const t of String(s).split(' ')){if((ls.at(-1)+' '+t).trim().length>m&&ls.at(-1))ls.push(t);else ls[ls.length-1]=(ls.at(-1)+' '+t).trim()}return ls.slice(0,max).map((x,i,a)=>i===a.length-1&&ls.length>max?clip(x+'…',px,size):clip(x,px,size))};
const wtxt=(s,size=11)=>String(s).length*size*.56;
const clip=(s,px,size=11)=>{s=String(s);const max=Math.max(4,Math.floor(px/(size*.56)));return s.length>max?s.slice(0,max-1).trimEnd()+'…':s};
const text=(x,y,s,o={})=>'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-family=\''+FONT+'\' font-size="'+(o.size||11)+'" fill="'+(o.fill||MUTED)+'"'+(o.anchor?' text-anchor="'+o.anchor+'"':'')+(o.weight?' font-weight="'+o.weight+'"':'')+(o.rot?' transform="rotate('+o.rot+' '+x.toFixed(1)+' '+y.toFixed(1)+')"':'')+'>'+esc(s)+'</text>';
function niceScale(min,max,n=5){if(!Number.isFinite(min)||!Number.isFinite(max)){min=0;max=1}if(!(max>min)){const d=Math.abs(max)||1;min-=d/2;max+=d/2}const raw=(max-min)/n,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p,m=f<1.5?1:f<3?2:f<3.5?2.5:f<7?5:10,step=m*p,lo=Math.floor(min/step+1e-9)*step,hi=Math.ceil(max/step-1e-9)*step,ticks=[];for(let v=lo;v<=hi+step/2;v+=step)ticks.push(+v.toPrecision(12));return{lo,hi,step,ticks}}
function tickFmt(step){let d=0;while(d<8&&Math.abs(Number(step.toFixed(d))-step)>1e-9)d++;const f=new Intl.NumberFormat('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'});return v=>f.format(v)}
const lab=(rows,size=11,cap=250)=>Math.min(cap,Math.max(40,...rows.map(r=>wtxt(r,size)))+26);

function barH(items,o={}){
  const L=lab(items.map(i=>i.label),12,270),R=70,T=30,B=14,w=720,rowH=28,h=T+items.length*rowH+B,pw=w-L-R;
  const vals=items.map(i=>i.value),sc=niceScale(Math.min(0,...vals),Math.max(0,...vals),5),fmt=o.tick||tickFmt(sc.step),x=v=>L+(v-sc.lo)/(sc.hi-sc.lo)*pw;
  let c=items.map((_,i)=>i%2===0?'<rect x="0" y="'+(T+i*rowH)+'" width="'+w+'" height="'+rowH+'" fill="'+BAND+'" fill-opacity=".7"/>':'').join('')+sc.ticks.map(t=>'<line x1="'+x(t)+'" x2="'+x(t)+'" y1="'+(T-6)+'" y2="'+(h-B)+'" stroke="'+(t===0?AXIS:GRID)+'"/>'+text(x(t),T-12,fmt(t),{anchor:'middle',size:10})).join('');
  items.forEach((it,i)=>{const y=T+i*rowH+5,v=it.value,x0=x(0),xv=x(v),neg=v<0,col=it.hl?RED:it.sel?GOLD:BLUE,em=it.hl||it.sel;c+='<g><title>'+esc(it.tip||it.label+': '+nf.format(v))+'</title><text x="'+(L-10)+'" y="'+(y+13)+'" font-family=\''+FONT+'\' font-size="12" font-weight="'+(em?800:600)+'" fill="'+(it.hl?RED:INK)+'" text-anchor="end">'+esc(clip(it.label,L-14,12))+'</text><rect x="'+Math.min(x0,xv)+'" y="'+y+'" width="'+Math.max(1.5,Math.abs(xv-x0))+'" height="18" fill="'+col+'" fill-opacity="'+(em?1:.82)+'"/>'+text(neg?xv-6:xv+7,y+13.5,o.valueFmt?o.valueFmt(v):nf.format(v),{fill:col,anchor:neg?'end':'start',size:12.5,weight:800})+'</g>'});
  return{content:c,w,h,label:o.aria||'Gráfico de barras',legend:spainLegend(items,items.some(i=>i.sel)?[[GOLD,o.selLabel||'Selección']]:[])}}

function lineChart(series,o={}){
  const pts=series.flatMap(s=>s.points),w=720,h=360,L=62,R=o.endLabels?118:24,T=22,B=44,pw=w-L-R,ph=h-T-B;
  const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin0=Math.min(...ys),ymax0=Math.max(...ys);
  const zero=ymin0>=0&&ymin0<=.45*ymax0,sc=niceScale(zero?0:ymin0-.05*(ymax0-ymin0||1),ymax0+.05*(ymax0-ymin0||1),5),fy=tickFmt(sc.step),x=v=>L+(v-xmin)/(xmax-xmin||1)*pw,y=v=>T+ph-(v-sc.lo)/(sc.hi-sc.lo)*ph;
  let c=sc.ticks.map(t=>'<line x1="'+L+'" x2="'+(w-R)+'" y1="'+y(t)+'" y2="'+y(t)+'" stroke="'+(t===0?AXIS:GRID)+'"/>'+text(L-8,y(t)+3.5,fy(t),{anchor:'end',size:10})).join('');
  const xt=[...new Set(xs)].sort((a,b)=>a-b),every=Math.max(1,Math.ceil(xt.length/9)),used=[];xt.forEach((t,i)=>{if(i%every===0||i===xt.length-1){if(used.length&&x(t)-used.at(-1)<34)return;used.push(x(t));c+='<line x1="'+x(t)+'" x2="'+x(t)+'" y1="'+(T+ph)+'" y2="'+(T+ph+4)+'" stroke="'+AXIS+'"/>'+text(x(t),T+ph+17,(o.xfmt||(v=>v))(t),{anchor:'middle',size:10})}});
  c+='<line x1="'+L+'" x2="'+(w-R)+'" y1="'+(T+ph)+'" y2="'+(T+ph)+'" stroke="'+AXIS+'"/>';
  if(o.ylabel)c+=text(L,12,o.ylabel,{size:10.5});
  const manyPts=pts.length/series.length<=60,ends=[];
  series=series.slice().sort((a,b)=>(a.hl?1:0)-(b.hl?1:0));
  series.forEach((s,i)=>{const col=s.hl?RED:s.color||PALETTE[i%PALETTE.length],a=s.points.slice().sort((p,q)=>p.x-q.x);let d='';a.forEach((p,j)=>{d+=(j&&p.x-a[j-1].x===(o.step||1)?'L':'M')+x(p.x).toFixed(1)+','+y(p.y).toFixed(1)+' '});c+='<path d="'+d+'" stroke="'+col+'" fill="none" stroke-width="'+(s.hl?3.2:2.2)+'" stroke-linejoin="round" stroke-linecap="round"/>'+(manyPts?a.map(p=>'<circle cx="'+x(p.x)+'" cy="'+y(p.y)+'" r="3" fill="#fff" stroke="'+col+'" stroke-width="1.8"><title>'+esc(p.tip)+'</title></circle>').join(''):a.map(p=>'<circle cx="'+x(p.x)+'" cy="'+y(p.y)+'" r="6" fill="transparent"><title>'+esc(p.tip)+'</title></circle>').join(''));if(o.endLabels&&a.length)ends.push({y:y(a.at(-1).y),t:s.name,col})});
  if(o.endLabels){ends.sort((p,q)=>p.y-q.y);for(let i=1;i<ends.length;i++)if(ends[i].y-ends[i-1].y<13)ends[i].y=ends[i-1].y+13;ends.forEach(e=>{c+=text(w-R+8,e.y+3.5,clip(e.t,R-10,10.5),{fill:e.col,size:10.5,weight:700})})}
  return{content:c,w,h,label:o.aria||'Gráfico de líneas',legend:series.length>1?[]:spainLegend(series)}}

function scatter(points,o={}){
  const w=720,h=400,L=70,R=22,T=34,B=52,pw=w-L-R,ph=h-T-B,xs=points.map(p=>p.x),ys=points.map(p=>p.y),sx=niceScale(Math.min(...xs),Math.max(...xs),6),sy=niceScale(Math.min(...ys),Math.max(...ys),5),fx=tickFmt(sx.step),fy=tickFmt(sy.step),x=v=>L+(v-sx.lo)/(sx.hi-sx.lo)*pw,y=v=>T+ph-(v-sy.lo)/(sy.hi-sy.lo)*ph;
  let c=sy.ticks.map(t=>'<line x1="'+L+'" x2="'+(w-R)+'" y1="'+y(t)+'" y2="'+y(t)+'" stroke="'+GRID+'"/>'+text(L-8,y(t)+3.5,fy(t),{anchor:'end',size:10})).join('')+sx.ticks.map(t=>'<line x1="'+x(t)+'" x2="'+x(t)+'" y1="'+T+'" y2="'+(T+ph)+'" stroke="'+GRID+'"/>'+text(x(t),T+ph+16,fx(t),{anchor:'middle',size:10})).join('');
  c+='<rect x="'+L+'" y="'+T+'" width="'+pw+'" height="'+ph+'" fill="none" stroke="'+AXIS+'"/>';
  const alpha=points.length>400?.28:points.length>120?.5:.8,r=points.length>400?3.4:4.2;
  c+=points.filter(p=>!p.hl).map(p=>'<circle cx="'+x(p.x).toFixed(1)+'" cy="'+y(p.y).toFixed(1)+'" r="'+r+'" fill="'+BLUE+'" fill-opacity="'+alpha+'" stroke="#fff" stroke-opacity=".6" stroke-width=".6"><title>'+esc(p.tip||'')+'</title></circle>').join('');
  if(points.length<=80&&points.some(p=>p.name)){const ys2=points.slice().sort((a,b)=>b.y-a.y),pick=new Set([ys2[0],ys2.at(-1)]);for(const p of pick)if(!p.hl&&p.name){const right=x(p.x)>L+pw*.8;c+=text(x(p.x)+(right?-8:8),y(p.y)+3.5,p.name,{size:10,fill:INK,anchor:right?'end':'start',weight:600})}}
  if(o.fit&&o.fit.slope!==null){const x0=Math.min(...xs),x1=Math.max(...xs);c+='<line x1="'+x(x0)+'" y1="'+y(o.fit.intercept+o.fit.slope*x0)+'" x2="'+x(x1)+'" y2="'+y(o.fit.intercept+o.fit.slope*x1)+'" stroke="'+RED+'" stroke-width="2.2"/>'}
  c+=text(L,T-14,o.ylabel||'',{size:10.5})+text(L+pw/2,h-10,o.xlabel||'',{anchor:'middle',size:10.5});
  if(o.stat)c+=text(w-R,T-14,o.stat,{anchor:'end',size:10.5,fill:INK,weight:600});
  for(const p of points.filter(p=>p.hl)){const right=x(p.x)>L+pw*.8;c+='<g><title>'+esc(p.tip||'')+'</title><circle cx="'+x(p.x).toFixed(1)+'" cy="'+y(p.y).toFixed(1)+'" r="7" fill="'+RED+'" stroke="#fff" stroke-width="1.6"/>'+text(x(p.x)+(right?-11:11),y(p.y)+4,p.name||'España',{size:11.5,fill:RED,weight:800,anchor:right?'end':'start'})+'</g>'}
  return{content:c,w,h,label:o.aria||'Diagrama de dispersión',legend:spainLegend(points)}}

function histogram(bins,o={}){
  const w=720,h=340,L=56,R=20,T=36,B=48,pw=w-L-R,ph=h-T-B,mx=Math.max(...bins.map(b=>b.n)),sy=niceScale(0,mx,5),fy=tickFmt(sy.step),bw=pw/bins.length,y=v=>T+ph-v/sy.hi*ph;
  let c=sy.ticks.map(t=>'<line x1="'+L+'" x2="'+(w-R)+'" y1="'+y(t)+'" y2="'+y(t)+'" stroke="'+(t===0?AXIS:GRID)+'"/>'+text(L-8,y(t)+3.5,fy(t),{anchor:'end',size:10})).join('');
  const every=Math.ceil(bins.length/(o.discrete?14:10));
  bins.forEach((b,i)=>{const bx=L+i*bw,bh=T+ph-y(b.n);c+='<g><title>'+esc(b.tip)+'</title><rect x="'+(bx+1.5)+'" y="'+y(b.n)+'" width="'+Math.max(1,bw-3)+'" height="'+bh+'" rx="1.5" fill="'+BLUE+'"/>'+(o.discrete&&bins.length<=14?text(bx+bw/2,y(b.n)-5,String(b.n),{anchor:'middle',size:10,fill:INK}):'')+(i%every===0?text(bx+(o.discrete?bw/2:0),T+ph+16,b.axis,{anchor:o.discrete?'middle':'start',size:10}):'')+'</g>'});
  if(!o.discrete)c+=text(L+pw,T+ph+16,o.maxLabel||'',{anchor:'end',size:10});
  const m=o.mean,sc=v=>L+(v-o.lo)/(o.hi-o.lo)*pw;
  if(m!==undefined&&o.hi>o.lo){const mx0=o.discrete?L+(m-o.lo+.5)/(o.hi-o.lo+1)*pw:sc(m);c+='<line x1="'+mx0+'" x2="'+mx0+'" y1="'+T+'" y2="'+(T+ph)+'" stroke="'+RED+'" stroke-width="1.6" stroke-dasharray="5 4"/>'+text(mx0+5,T+9,'media '+nf.format(m),{fill:RED,size:10.5,weight:700})}
  c+=text(L+pw/2,h-8,o.xlabel||'',{anchor:'middle',size:10.5})+text(L-4,14,'Personas',{size:10.5});
  return{content:c,w,h,label:o.aria||'Histograma'}}

function dotCI(rows,o={}){
  const L=lab(rows.map(r=>r.label),12,230),w=720,log=!!o.log;
  const valW=Math.max(...rows.map(r=>wtxt(nf.format(r.m),13)+(r.n!==undefined?wtxt((r.nLabel||o.nLabel||'n = ')+r.n,10)+8:0)))+26,R=Math.max(118,Math.ceil(valW)),T=36,B=22,rowH=32,h=T+rows.length*rowH+B,pw=w-L-R;
  const lo0=Math.min(...rows.map(r=>r.lo),...(o.ref!==undefined?[o.ref]:[])),hi0=Math.max(...rows.map(r=>r.hi),...(o.ref!==undefined?[o.ref]:[]));
  let sc,ticks,x,ft;
  if(log){
    const cand=[.1,.125,.2,.25,.5,1,2,4,5,8,10,16,20,32,50,64,100,200,500,1000],mn=o.range?o.range[0]:lo0,mx=o.range?o.range[1]:hi0;
    let a=cand.filter(t=>t<=mn).pop()??cand[0],z=cand.find(t=>t>=mx)??cand.at(-1);
    ticks=cand.filter(t=>t>=a&&t<=z);if(ticks.length>8)ticks=ticks.filter((t,i)=>i%2===0||t===1);
    const la=Math.log(a),lz=Math.log(z);x=v=>L+(Math.log(Math.min(z,Math.max(a,v)))-la)/(lz-la)*pw;ft=t=>nf.format(t);sc={lo:a,hi:z};
  }else{
    sc=o.range?niceScale(o.range[0],o.range[1],5):niceScale(lo0,hi0,5);ticks=sc.ticks;const f0=tickFmt(sc.step);ft=f0;x=v=>L+(Math.min(sc.hi,Math.max(sc.lo,v))-sc.lo)/(sc.hi-sc.lo)*pw;
  }
  const clipL=v=>v<sc.lo,clipR=v=>v>sc.hi,best=-1;
  let c='';
  rows.forEach((r,i)=>{if(i%2===0)c+='<rect x="0" y="'+(T+i*rowH-2)+'" width="'+w+'" height="'+rowH+'" fill="'+BAND+'" fill-opacity=".7"/>'});
  c+=ticks.map(t=>'<line x1="'+x(t).toFixed(1)+'" x2="'+x(t).toFixed(1)+'" y1="'+(T-8)+'" y2="'+(h-B)+'" stroke="'+INK+'" stroke-opacity=".09"/>'+text(x(t),T-14,ft(t),{anchor:'middle',size:10})).join('');
  if(o.ref!==undefined)c+='<line x1="'+x(o.ref)+'" x2="'+x(o.ref)+'" y1="'+(T-8)+'" y2="'+(h-B)+'" stroke="'+INK+'" stroke-opacity=".55" stroke-dasharray="4 4"/>'+text(x(o.ref),h-6,o.refLabel||'media global',{anchor:'middle',size:9.5,weight:700});
  rows.forEach((r,i)=>{const y=T+i*rowH+rowH/2-2,col=r.pooled?INK:r.hl?RED:BLUE,xl=x(r.lo),xh=x(r.hi),xm=x(r.m);
    if(r.pooled&&i>0)c+='<line x1="0" x2="'+w+'" y1="'+(T+i*rowH-2)+'" y2="'+(T+i*rowH-2)+'" stroke="'+INK+'" stroke-width="1.5"/>';
    c+='<g><title>'+esc(r.tip)+'</title>'+text(L-12,y+(r.n!==undefined&&r.sub?-1:4),clip(r.label,L-16,12),{anchor:'end',fill:r.hl?RED:INK,weight:r.pooled||r.hl?800:700,size:12})+(r.sub?text(L-12,y+12,r.sub,{anchor:'end',size:9.5}):'')+'<line x1="'+xl+'" x2="'+xh+'" y1="'+y+'" y2="'+y+'" stroke="'+col+'" stroke-width="3" stroke-linecap="round" stroke-opacity="'+(r.pooled?1:.55)+'"/>'
      +(clipL(r.lo)?'<path d="M'+(xl+6)+' '+(y-5)+' L'+xl+' '+y+' L'+(xl+6)+' '+(y+5)+'" fill="none" stroke="'+col+'" stroke-width="1.8"/>':'')
      +(clipR(r.hi)?'<path d="M'+(xh-6)+' '+(y-5)+' L'+xh+' '+y+' L'+(xh-6)+' '+(y+5)+'" fill="none" stroke="'+col+'" stroke-width="1.8"/>':'')
      +(r.pooled?'<path d="M'+xm+' '+(y-8)+' L'+(xm+8)+' '+y+' L'+xm+' '+(y+8)+' L'+(xm-8)+' '+y+' Z" fill="'+INK+'" stroke="#fff" stroke-width="1.4"/>':'<circle cx="'+xm+'" cy="'+y+'" r="7" fill="'+col+'" stroke="#fff" stroke-width="1.4"/>')
      +text(w-R+14,y+4.5,nf.format(r.m),{fill:col,weight:800,size:13})+(r.n!==undefined?text(w-R+14+wtxt(nf.format(r.m),13)+8,y+4.5,(r.nLabel||o.nLabel||'n = ')+r.n,{size:10}):'')+'</g>'});
  return{content:c,w,h,label:o.aria||'Medias con intervalo de confianza',legend:spainLegend(rows)}}

const p1=new Intl.NumberFormat('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1});
function stacked100(rows,o={}){
  const L=lab(rows.map(r=>r.label),11,270),R=24,T=34,B=10,w=720,rowH=26,h=T+rows.length*rowH+B,pw=w-L-R,x=p=>L+p/100*pw;
  let c=[0,25,50,75,100].map(t=>'<line x1="'+x(t)+'" x2="'+x(t)+'" y1="'+(T-6)+'" y2="'+(h-B)+'" stroke="'+GRID+'"/>'+text(x(t),T-12,t+' %',{anchor:'middle',size:10})).join('');
  rows.forEach((r,i)=>{const y=T+i*rowH+3,a=100-r.pctB,t=r.tip;c+='<g><title>'+esc(t)+'</title>'+text(L-8,y+13,clip(r.label,L-12),{anchor:'end',fill:r.hl?RED:INK,weight:r.hl?800:400})+'<rect x="'+x(0)+'" y="'+y+'" width="'+(x(a)-x(0))+'" height="18" fill="'+BLUE+'"/><rect x="'+x(a)+'" y="'+y+'" width="'+(x(100)-x(a))+'" height="18" fill="'+GOLD+'"/>'+(r.hl?'<rect x="'+(x(0)-3)+'" y="'+(y-2)+'" width="'+(x(100)-x(0)+6)+'" height="22" fill="none" stroke="'+RED+'" stroke-width="2"/>':'')+(a>12?text(x(a/2),y+13,p1.format(a)+' %',{anchor:'middle',fill:'#fff',size:10.5,weight:600}):'')+(r.pctB>12?text(x(a+r.pctB/2),y+13,p1.format(r.pctB)+' %',{anchor:'middle',fill:'#fff',size:10.5,weight:600}):'')+'</g>'});
  return{content:c,w,h,label:o.aria||'Composición porcentual',legend:[[BLUE,o.a||'Hombres'],[GOLD,o.b||'Mujeres'],...(rows.some(r=>r.hl)?[[RED,'España (recuadro)']]:[])]}}

function heatmap(rows,cols,cell,o={}){
  const L=lab(rows,11,260),R=cols.length>7?84:16,w=720,nC=cols.length,rotate=nC>7,cw=Math.max(rotate?44:78,Math.min(150,Math.floor((w-L-R)/nC))),pw=cw*nC,rowH=36,lines=cols.map(c=>{if(rotate)return[clip(c,120,10.5)];const m=Math.max(8,Math.floor(cw/6.2)),ws=String(c).split(' '),ls=[''];for(const t of ws){if((ls.at(-1)+' '+t).trim().length>m&&ls.at(-1))ls.push(t);else ls[ls.length-1]=(ls.at(-1)+' '+t).trim()}return ls.slice(0,3).map(s=>clip(s,cw-4,10.5))}),T=rotate?96:18+12*Math.max(...lines.map(l=>l.length))+8,h=T+rows.length*rowH+12,W=Math.max(w,L+pw+R);
  let c='';
  cols.forEach((col,j)=>{const cx=L+cw*j+cw/2;if(rotate)c+='<g><title>'+esc(col)+'</title>'+text(cx+3,T-8,lines[j][0],{size:10.5,fill:INK,rot:-45,anchor:'start'})+'</g>';else c+='<g><title>'+esc(col)+'</title>'+lines[j].map((s,k)=>text(cx,T-8-(lines[j].length-1-k)*12,s,{anchor:'middle',size:10.5,fill:o.hlCol&&o.hlCol(j)?RED:INK,weight:o.hlCol&&o.hlCol(j)?800:600})).join('')+'</g>'});
  rows.forEach((r,i)=>{const y=T+i*rowH;const rl=wrap(r,L-14);c+='<g><title>'+esc(r)+'</title>'+rl.map((t,k)=>text(L-8,y+rowH/2+3.5-(rl.length-1)*6+k*12,t,{anchor:'end',fill:o.hlRow&&o.hlRow(i)?RED:INK,weight:o.hlRow&&o.hlRow(i)?800:400})).join('')+'</g>';cols.forEach((col,j)=>{const k=cell(i,j),v=k.v===null?0:Math.max(0,Math.min(1,k.v)),bg=k.v===null?'#f3f5f5':mix(v);c+='<g><title>'+esc(k.tip)+'</title><rect x="'+(L+cw*j+1)+'" y="'+(y+1)+'" width="'+(cw-2)+'" height="'+(rowH-2)+'" fill="'+bg+'"/>'+text(L+cw*j+cw/2,y+rowH/2+3.8,k.text,{anchor:'middle',size:cw<60?9.5:11,fill:v>.55?'#fff':INK,weight:v>.55?700:500})+'</g>'})});
  return{content:c,w:W,h,label:o.aria||'Mapa de calor'}}
function mix(v){const a=[245,240,232],b=[139,11,31],k=Math.pow(v,.8);return'rgb('+a.map((x,i)=>Math.round(x+(b[i]-x)*k)).join(',')+')'}

root.PenalCharts={niceScale,tickFmt,barH,lineChart,scatter,histogram,dotCI,stacked100,heatmap,PALETTE,RED,GOLD,esc};
})(typeof window==='undefined'?globalThis:window);
