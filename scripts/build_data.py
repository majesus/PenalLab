#!/usr/bin/env python3
"""Normalización reproducible de fuentes oficiales. No imputa datos."""
from pathlib import Path
import csv, json, itertools, math
import openpyxl

ROOT=Path(__file__).resolve().parents[1]
RAW=ROOT/'data/raw'
OUT=ROOT/'data/processed'
OUT.mkdir(exist_ok=True)
sets=[]
EU='https://ec.europa.eu/eurostat/databrowser/view/'
ES='https://www.interior.gob.es/opencms/es/archivos-y-documentacion/documentacion-y-publicaciones/anuarios-y-estadisticas/anuarios-estadisticos-anteriores/anuario-estadistico-2025/index.html'
ES24='https://www.interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/anuarios-y-estadisticas/ultimo-anuario-estadistico/Anuario-Estadistico-2024_web.pdf#page=399'
FR='https://www.justice.gouv.fr/sites/default/files/2026-03/series_statistiques_ppsmj.pdf'
def pct(n,d):return 100*n/d if n is not None and d not in (0,None) else None
def rate(n,d):return 100000*n/d if n is not None and d not in (0,None) else None
def jsds(name):
    obj=json.loads((RAW/(name+'.json')).read_text(encoding='utf-8'))
    dims=obj['id']; cats=[]
    for d in dims:
        idx=obj['dimension'][d]['category']['index']
        cats.append(sorted(idx,key=idx.get) if isinstance(idx,dict) else idx)
    vals=obj['value']; flags=obj.get('status',{})
    res=[]
    for i,combo in enumerate(itertools.product(*cats)):
        v=vals.get(str(i)) if isinstance(vals,dict) else vals[i]
        if v is not None:
            res.append(dict(zip(dims,combo),value=v,flag=flags.get(str(i),'') if isinstance(flags,dict) else (flags[i] or '')))
    return res,obj
def add(id,title,description,source,rows,dims,nums,notes='',time='anio'):
    assert rows,id
    fields=list(dict.fromkeys([k for r in rows for k in r]))
    with (OUT/(id+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
    sets.append(dict(id=id,title=title,description=description,source=source,rows=rows,dims=dims,nums=nums,notes=notes,time=time))
def read(name):return list(csv.DictReader((RAW/name).open(encoding='utf-8-sig')))
def pivot(rows, keys, code):
    result={}
    for r in rows:
        k=tuple(r[i] for i in keys)
        result.setdefault(k,{})[r[code]]=r['value']
    return result
def euro_table(code,title,dimensions,unit='NR'):
    rows,obj=jsds(code)
    labels={k:v['category']['label'] for k,v in obj['dimension'].items()}
    # Mantener las dimensiones originales; no sumar subtotales.
    rr=[]
    for r in rows:
        if r['unit']!=unit:continue
        out={'pais':r['geo'],'anio':int(r['time'])}
        for k,l in dimensions.items():out[l]=labels[k][r[k]]
        out['valor']=r['value'];out['flag']=r['flag'];rr.append(out)
    add(code,title, 'Observaciones oficiales Eurostat: '+obj['label'],EU+code+'/default/table',rr,['pais',*dimensions.values()],{'valor':'Personas' if unit=='NR' else 'Valor'},'Cada fila es una celda agregada. No sumar categorías que contienen totales; conservar las banderas de calidad. Los delitos disponibles son únicamente las categorías ICCS difundidas.')
ctz,_=jsds('crim_pris_ctz'); age,_=jsds('crim_pris_age'); tri,_=jsds('crim_pris_tri'); cap,_=jsds('crim_pris_cap'); pop,_=jsds('migr_pop1ctz')
C=pivot([r for r in ctz if r['unit']=='NR'],['geo','time'],'citizen')
R=pivot([r for r in ctz if r['unit']=='P_HTHAB'],['geo','time'],'citizen')
A=pivot([r for r in age if r['unit']=='NR' and r['age']=='TOTAL'],['geo','time'],'sex')
T=pivot([r for r in tri if r['unit']=='NR'],['geo','time'],'leg_stat')
K=pivot([r for r in cap if r['unit']=='NR'],['geo','time'],'indic_cr')
P=pivot(pop,['geo','time'],'citizen')
rows=[]
for (geo,t),c in sorted(C.items()):
    y=int(t); p=P.get((geo,str(y+1)),{}); a=A.get((geo,t),{}); tr=T.get((geo,t),{}); k=K.get((geo,t),{})
    total=c.get('TOTAL'); foreign=c.get('FOR'); national=c.get('NAT')
    pt=p.get('TOTAL'); pn=p.get('NAT'); pf=p.get('FOR_STLS')
    rows.append(dict(pais=geo,anio=y,total=total,nacionales=national,extranjeros=foreign,pct_extranjeros=pct(foreign,total),pct_extranjeros_conocidos=pct(foreign,national+foreign if national is not None and foreign is not None else None),pct_ciudadania_desconocida=pct(total-national-foreign,total) if None not in (total,national,foreign) else None,tasa_oficial=R.get((geo,t),{}).get('TOTAL'),residentes=pt,residentes_nacionales=pn,residentes_extranjeros_o_apatridas=pf,pct_residentes_extranjeros_o_apatridas=pct(pf,pt),mujeres=a.get('F'),pct_mujeres=pct(a.get('F'),a.get('T')),preventivos=tr.get('TRI_PRE'),pct_preventivos=pct(tr.get('TRI_PRE'),tr['TRI_PRE']+tr['TRI_SPSD'] if tr.get('TRI_PRE') is not None and tr.get('TRI_SPSD') is not None else None),capacidad=k.get('PRIS_OFF_CAP'),ocupacion=pct(k.get('PRIS_ACT_CAP'),k.get('PRIS_OFF_CAP')),ratio_stock_residentes_extranjeros=rate(foreign,pf),ratio_stock_residentes_nacionales=rate(national,pn)))
add('eu_panel','Europa · panel país-año','Serie comparable de indicadores penitenciarios y población residente.',EU+'crim_pris_ctz/default/table',rows,['pais'],{'total':'Reclusos totales','nacionales':'Reclusos nacionales','extranjeros':'Reclusos extranjeros','pct_extranjeros':'% extranjeros entre reclusos (denominador: total)','pct_extranjeros_conocidos':'% extranjeros entre reclusos de ciudadanía conocida (nacionales + extranjeros)','pct_ciudadania_desconocida':'% reclusos con ciudadanía no clasificada (total − nacionales − extranjeros)','tasa_oficial':'Reclusos por 100.000 hab. (Eurostat)','residentes':'Residentes a 1 enero siguiente','residentes_nacionales':'Residentes nacionales','residentes_extranjeros_o_apatridas':'Residentes extranjeros y apátridas','pct_residentes_extranjeros_o_apatridas':'% residentes extranjeros y apátridas','mujeres':'Mujeres reclusas','pct_mujeres':'% mujeres','preventivos':'Preventivos','pct_preventivos':'% preventivos sobre preventivos + con sentencia (crim_pris_tri)','capacidad':'Capacidad oficial','ocupacion':'Ocupación % de capacidad','ratio_stock_residentes_extranjeros':'Stock extranjero / 100.000 residentes extranjeros y apátridas','ratio_stock_residentes_nacionales':'Stock nacional / 100.000 residentes nacionales'},'Denominador residentes (migr_pop1ctz) = 1 enero del año siguiente; ciudadanía FOR_STLS. Puede haber personas no residentes en prisión. Los cocientes no son probabilidades ni tasas de delincuencia. Las fuentes y fechas pueden diferir; no imputar ausencias. Para análisis transversal, fijar un año; para temporal, un país. El % de extranjeros se ofrece con dos denominadores: el total y la suma nacionales + extranjeros; en 82 país-año ambos difieren porque el total incluye ciudadanía no clasificada (análisis de sensibilidad). El % de preventivos usa numerador y denominador de la misma tabla (crim_pris_tri), como el porcentaje oficial de Eurostat; el total de crim_pris_ctz puede no coincidir con esa suma.')
for code,title,dim in [('crim_pris_ctz','Europa · ciudadanía',{'citizen':'ciudadania'}),('crim_pris_age','Europa · edad y sexo',{'age':'edad','sex':'sexo'}),('crim_pris_tri','Europa · situación procesal',{'leg_stat':'situacion'}),('crim_pris_off','Europa · delitos seleccionados y sexo',{'iccs':'delito','sex':'sexo'}),('crim_pris_cap','Europa · capacidad y ocupación',{'indic_cr':'indicador'})]:
    euro_table(code,title,dim)

w=openpyxl.load_workbook(RAW/'espana_2025.xlsx',read_only=True,data_only=True)
def sheet(n):return w[f'TABLA 4-1-{n}'].values
def numeric(x):return isinstance(x,(int,float)) and not isinstance(x,bool)
sexhist={r[0]:(r[2],r[3]) for r in sheet(2) if numeric(r[0]) and 1990<=r[0]<=2025}
hist=[]
for r in sheet(11):
    if numeric(r[0]) and 1990<=r[0]<=2025:
        y,n,f,t=int(r[0]),r[1],r[3],r[4]; h,m=sexhist[y]
        hist.append(dict(anio=y,pais='ES',nacionales=n,extranjeros=f,total=t,pct_extranjeros=pct(f,t),hombres=h,mujeres=m,pct_mujeres=pct(m,t)))
common={'nacionales':'Nacionales','extranjeros':'Extranjeros','total':'Total','pct_extranjeros':'% extranjeros'}
add('es_serie','España · evolución 1990–2025','Stock al 31 de diciembre; tablas 4-1-2 y 4-1-11.',ES,hist,['pais'],{**common,'hombres':'Hombres','mujeres':'Mujeres','pct_mujeres':'% mujeres'},'España completa (incluye Cataluña y País Vasco).')
nat=[]
for r in read('espana_nacionalidad_2024.csv'):
    h,m=int(r['hombres']),int(r['mujeres']);nat.append(dict(anio=2024,nacionalidad=r['nacionalidad'],hombres=h,mujeres=m,total=h+m,pct_extranjeros=pct(h+m,19339),pct_mujeres=pct(m,h+m)))
for r in sheet(14):
    if isinstance(r[0],str) and numeric(r[3]) and r[0] not in ('Total','Unión Europea'):
        h,m,t=r[3],r[5],r[7];nat.append(dict(anio=2025,nacionalidad=r[0],hombres=h,mujeres=m,total=t,pct_extranjeros=pct(t,20871),pct_mujeres=pct(m,t)))
for y,expected in [(2024,19339),(2025,20871)]:
    assert sum(r['total'] for r in nat if r['anio']==y)==expected
add('es_nacionalidad','España · nacionalidad × sexo','Tabla 4-1-14, 2024 y 2025; desglose íntegro publicado (26 Estados UE, otros países seleccionados y Otra).',ES,nat,['nacionalidad'],{'total':'Reclusos','hombres':'Hombres','mujeres':'Mujeres','pct_extranjeros':'% del stock extranjero','pct_mujeres':'% mujeres en el grupo'},'No se incluye el subtotal Unión Europea para evitar doble recuento. Otra es un residual, no un país. No existe cruce nacionalidad × delito en esta tabla. 2024: '+ES24)
country_codes=dict(zip(['Alemania','Austria','Bélgica','Bulgaria','Chipre','Croacia','Dinamarca','Eslovenia','Estonia','Finlandia','Francia','Grecia','Hungría','Irlanda','Italia','Letonia','Lituania','Luxemburgo','Malta','Países Bajos','Polonia','Portugal','República Checa','República Eslovaca','Rumanía','Suecia','Argelia','Colombia','Ecuador','Marruecos','Nigeria','Venezuela','Reino Unido'], 'DE AT BE BG CY HR DK SI EE FI FR EL HU IE IT LV LT LU MT NL PL PT CZ SK RO SE DZ CO EC MA NG VE UK'.split()))
popes,_=jsds('migr_pop1ctz_es')
popes={(r['citizen'],r['time']):r['value'] for r in popes}
composition=[]
for r in nat:
    if r['nacionalidad']=='Otra':continue
    if str(r['anio']+1) not in {t for _,t in popes}:continue
    den=popes.get((country_codes[r['nacionalidad']],str(r['anio']+1)))
    composition.append(dict(**r,residentes=den,ratio_stock_residentes=rate(r['total'],den)))
add('es_residentes','España · nacionalidad y población residente','Anuario 4-1-14 + Eurostat migr_pop1ctz. Los denominadores ausentes se mantienen vacíos; 2026 aún no disponible en la descarga.',EU+'migr_pop1ctz/default/table',composition,['nacionalidad'],{'total':'Personas reclusas','hombres':'Hombres reclusos','mujeres':'Mujeres reclusas','pct_extranjeros':'% del stock extranjero','residentes':'Residentes, 1 enero siguiente','ratio_stock_residentes':'Stock / 100.000 residentes de la misma ciudadanía'},'Cociente de stocks, NO tasa de criminalidad ni riesgo individual. El numerador puede incluir personas no residentes. No se asigna un denominador a Otra ni se imputan países o años sin datos.')
for n,id,title,category,cols in [(3,'es_procesal','España · situación procesal','situacion',[1,3,4,5,6,7,8,9,10,11,12,13]),(4,'es_grado','España · grado penitenciario','grado',[1,3,4,5,6,7,8,9,10,11,12,13]),(5,'es_edad_penados','España · edad de penados','edad',list(range(2,14))),(6,'es_edad_preventivos','España · edad de preventivos','edad',list(range(2,14))),(8,'es_delitos','España · delito principal (penados, LO 10/1995)','delito',list(range(3,15)))]:
    rr=[]
    for r in sheet(n):
        if not isinstance(r[0],str) or not numeric(r[cols[-1]]) or r[0]=='Total':continue
        for k,admin in enumerate(['AGE','Cataluña','País Vasco','España (total)']):
            h,m,t=(r[j] for j in cols[k*3:k*3+3]);rr.append(dict(anio=2025,administracion=admin,**{category:r[0]},hombres=h,mujeres=m,total=t,pct_mujeres=pct(m,t)))
    add(id,title,f'Anuario 2025, tabla 4-1-{n}; 31/12/2025.',ES,rr,['administracion',category],{'total':'Personas','hombres':'Hombres','mujeres':'Mujeres','pct_mujeres':'% mujeres'},'Seleccione una sola administración. España (total) incluye AGE, Cataluña y País Vasco; no sumar simultáneamente. En tablas 4, 5 y 8 Cataluña incluye penados con preventivas. No hay cruce con nacionalidad.')
rr=[]
for r in sheet(15):
    if isinstance(r[0],str) and numeric(r[5]) and r[0]!='Total':
        rr.append(dict(anio=2025,comunidad=r[0],hombres=r[3],mujeres=r[4],total=r[5],pct_mujeres=pct(r[4],r[5])))
add('es_ccaa','España · comunidades autónomas','Tabla 4-1-15, stock al 31/12/2025.',ES,rr,['comunidad'],{'total':'Personas','hombres':'Hombres','mujeres':'Mujeres','pct_mujeres':'% mujeres'},'Ubicación de centro; no necesariamente residencia habitual.')
fr=[]
for r in read('francia_detenidos_tabla19.csv'):
    y,n,f,t=(int(r[k]) for k in ['anio','nacionales','extranjeros','total']);fr.append(dict(anio=y,pais='FR',nacionales=n,extranjeros=f,total=t,pct_extranjeros=pct(f,t)))
add('fr_detenidos','Francia · detenidos, ciudadanía','Tabla 19, 2015–2026. Stock a 1 de enero.',FR+'#page=29',fr,['pais'],common,'Extranjeros incluye apátridas y nacionalidad mal definida. 2015 reconstruido retrospectivamente.')
fr=[]
for r in read('francia_ecroues_tabla20.csv'):
    for y,den in [(2006,8597),(2016,14840),(2026,22765)]:
        if r[str(y)]:
            n=int(r[str(y)]);fr.append(dict(anio=y,grupo=r['grupo'],total=n,pct_extranjeros=pct(n,den)))
add('fr_ecroues','Francia · personas bajo écrou por ciudadanía','Tabla 20; 1 enero 2006, 2016, 2026.',FR+'#page=30',fr,['grupo'],{'total':'Personas bajo registro penitenciario','pct_extranjeros':'% del stock extranjero'},'Écroués incluye personas bajo registro penitenciario que no están físicamente detenidas. No equiparar con detenidos. Europa 2006 aparece como cero en la publicación y se omite por la anomalía de cobertura; no se interpreta como ausencia real. Por ello, el % de 2006 se calcula sobre 8.597, suma de los grupos publicados sin Europa: no es comparable con los porcentajes de 2016 y 2026.')
from expanded_data import append_expanded
append_expanded(RAW,sets,add,jsds,euro_table,hist,nat,country_codes,pct,rate)
PRISON_NOTE=' Fecha de referencia (metadatos de Eurostat «Crime and criminal justice», certificados el 29 de abril de 2026): 31 de diciembre, salvo Dinamarca (1 de septiembre), Alemania (30 de noviembre y 31 de marzo), Eslovenia (31 de enero), Suecia (1 de octubre), Noruega (1 de enero) y Suiza (31 de enero del año siguiente). Son recuentos de un solo día, que pueden no representar la media anual (sobre todo con indultos o amnistías). Eurostat excluye de las personas recluidas a quienes están retenidos por motivos administrativos, por ejemplo de inmigración. Véase docs/eurostat_metadatos.md.'
JUST_NOTE=' Periodo de referencia: año natural (metadatos de Eurostat «Crime and criminal justice», 29 de abril de 2026); algunas jurisdicciones usan otras fechas. Véase docs/eurostat_metadatos.md.'
for _s in sets:
    if _s['id']=='eu_panel' or _s['id'].startswith('crim_pris_'):_s['notes']=(_s.get('notes') or '')+PRISON_NOTE
    elif _s['id'].startswith('crim_just_'):_s['notes']=(_s.get('notes') or '')+JUST_NOTE
payload=json.dumps(sets,ensure_ascii=False,separators=(',',':'),allow_nan=False)
(OUT/'catalog.json').write_text(payload,encoding='utf8')
(OUT/'catalog.js').write_text('window.PENAL_DATA='+payload+';\n',encoding='utf8')
print('Conjuntos:',len(sets),'filas:',sum(len(s['rows']) for s in sets))
