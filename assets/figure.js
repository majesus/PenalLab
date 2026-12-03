/* Composición de la figura de PenalLab: cabecera (kicker, titular, subtítulo), gráfico centrado y ficha técnica al pie.
 * Todo va dentro del mismo SVG para que una captura o la exportación conserven título, fuente, método y cautelas.
 * Función pura: recibe {content,w,h,label,legend} de PenalCharts y devuelve otro objeto del mismo tipo. */
(function(root){
const SANS='Inter,"Segoe UI",Helvetica,Arial,sans-serif',DISPLAY='"Bebas Neue",Impact,"Arial Narrow",sans-serif',INK='#1A1A1A',RED='#C8102E',CREAM='#F5F0E8';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function wrap(s,px,size,k=.52){const max=Math.max(12,Math.floor(px/(size*k))),out=[];let cur='';for(let w of String(s).split(/\s+/)){if(!w)continue;while(w.length>max){if(cur){out.push(cur);cur=''}out.push(w.slice(0,max));w=w.slice(max)}if((cur+' '+w).trim().length>max&&cur){out.push(cur);cur=w}else cur=(cur+' '+w).trim()}if(cur)out.push(cur);return out}
const T=(x,y,s,o={})=>'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-family=\''+(o.font||SANS)+'\' font-size="'+(o.size||10)+'" fill="'+(o.fill||INK)+'"'+(o.weight?' font-weight="'+o.weight+'"':'')+(o.anchor?' text-anchor="'+o.anchor+'"':'')+(o.ls?' letter-spacing="'+o.ls+'"':'')+(o.op?' fill-opacity="'+o.op+'"':'')+'>'+esc(s)+'</text>';
function compose(ch,o={}){
  const W=Math.max(760,Math.ceil(ch.w)),M=24,tw=W-2*M,dx=(W-ch.w)/2;
  let head='',y=0;
  head+='<rect x="0" y="0" width="'+W+'" height="6" fill="'+RED+'"/>';
  y=30;head+=T(M,y,(o.kicker||'PENALLAB · LABORATORIO DE DATOS PENITENCIARIOS').toUpperCase(),{size:9.5,weight:800,fill:RED,ls:1.4});
  const tl=wrap(String(o.title||'').toUpperCase(),tw,30,.4).slice(0,2);y+=6;
  tl.forEach(l=>{y+=32;head+=T(M,y,l,{font:DISPLAY,size:32,ls:.4})});
  const sl=wrap(o.subtitle||'',tw,12.5,.5).slice(0,3);y+=4;
  sl.forEach(l=>{y+=17;head+=T(M,y,l,{size:12.5,op:.8})});
  y+=14;head+='<line x1="'+M+'" x2="'+(W-M)+'" y1="'+y+'" y2="'+y+'" stroke="'+INK+'" stroke-width="1.5"/>';
  let ly=y+18;
  if(ch.legend&&ch.legend.length){let lx=M;for(const [c,t] of ch.legend){head+='<rect x="'+lx+'" y="'+(ly-9)+'" width="11" height="11" fill="'+c+'"/>'+T(lx+16,ly,t,{size:10.5,weight:700});lx+=34+String(t).length*6}ly+=14}
  const top=(ch.legend&&ch.legend.length?ly:y)+6,bodyH=ch.h;
  let foot='',fy=top+bodyH+10;
  const res=o.res;
  if(res&&(res.verdict||res.text||(res.facts&&res.facts.length))){
    foot+='<line x1="'+M+'" x2="'+(W-M)+'" y1="'+fy+'" y2="'+fy+'" stroke="'+INK+'" stroke-width="1.5"/>';
    fy+=16;foot+=T(M,fy,'RESULTADOS CLAVE',{size:8.5,weight:800,fill:RED,ls:1.3});
    if(res.verdict){wrap(res.verdict,tw,15,.55).slice(0,2).forEach(l=>{fy+=20;foot+=T(M,fy,l,{size:15,weight:800})})}
    if(res.text){fy+=2;wrap(res.text,tw,11.5,.5).slice(0,6).forEach(l=>{fy+=15.5;foot+=T(M,fy,l,{size:11.5,op:.86})})}
    const fs=(res.facts||[]).filter(f=>f&&f[1]!==undefined&&f[1]!==null&&f[1]!=='').slice(0,5);
    if(fs.length){fy+=12;const g=8,bw=(tw-g*(fs.length-1))/fs.length;
      fs.forEach(([k,v],i)=>{const bx=M+i*(bw+g),kl=wrap(String(k).toUpperCase(),bw-14,8,.62).slice(0,2),vs=String(v),vsz=vs.length*13>bw-16?Math.max(14,Math.floor((bw-16)/vs.length*1.9)):24;
        foot+='<rect x="'+bx.toFixed(1)+'" y="'+fy+'" width="'+bw.toFixed(1)+'" height="52" fill="'+CREAM+'"/><rect x="'+bx.toFixed(1)+'" y="'+fy+'" width="'+bw.toFixed(1)+'" height="3" fill="'+(i===0?RED:INK)+'"/>';
        kl.forEach((l,j)=>{foot+=T(bx+7,fy+14+j*9.5,l,{size:8,weight:800,ls:.6,op:.7})});
        foot+=T(bx+7,fy+46,vs,{font:DISPLAY,size:vsz,ls:.3})});
      fy+=52}
    fy+=14}
  foot+='<line x1="'+M+'" x2="'+(W-M)+'" y1="'+fy+'" y2="'+fy+'" stroke="'+INK+'" stroke-width="1.5"/>';
  fy+=14;foot+=T(M,fy,'FICHA TÉCNICA',{size:8.5,weight:800,fill:RED,ls:1.3});
  for(const [k,v] of (o.ficha||[])){if(!v)continue;const lines=wrap(k+': '+v,tw,9.2,.5);lines.forEach((l,i)=>{fy+=12.4;if(i===0){const kk=k+': ';foot+='<text x="'+M+'" y="'+fy.toFixed(1)+'" font-family=\''+SANS+'\' font-size="9.2" fill="'+INK+'"><tspan font-weight="800">'+esc(kk)+'</tspan><tspan fill-opacity=".82">'+esc(l.slice(kk.length))+'</tspan></text>'}else foot+=T(M,fy,l,{size:9.2,op:.82})})}
  fy+=18;foot+='<line x1="'+M+'" x2="'+(W-M)+'" y1="'+(fy-11)+'" y2="'+(fy-11)+'" stroke="'+INK+'" stroke-opacity=".25"/>';
  foot+=T(M,fy,'PenalLab · github.com/majesus/penallab',{size:9.5,weight:800,ls:.4})+T(W-M,fy,(o.stamp||'')+' · Cálculos en el navegador',{size:9,anchor:'end',op:.7});
  const H=fy+12;
  const content='<rect width="'+W+'" height="'+H+'" fill="#fff"/><rect x=".5" y=".5" width="'+(W-1)+'" height="'+(H-1)+'" fill="none" stroke="'+INK+'" stroke-opacity=".18"/>'+head+'<g transform="translate('+dx.toFixed(1)+','+top.toFixed(1)+')">'+ch.content+'</g>'+foot;
  return{content,w:W,h:H,label:(o.title?o.title+'. ':'')+(ch.label||'Gráfico')};
}
root.PenalFigure={compose,wrap};
})(typeof window==='undefined'?globalThis:window);
