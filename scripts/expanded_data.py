"""V2: fuentes verificadas; cada tabla conserva unidad, corte y universo originales."""
from pathlib import Path
import csv, json, zipfile, re, datetime, collections, xml.etree.ElementTree as ET
import openpyxl

INE='https://www.ine.es/jaxiT3/Tabla.htm?t='
CENSO='https://www.ine.es/dyngs/Prensa/Censo22026.htm'
NOTA='https://www.ine.es/dyngs/Prensa/EPCAEPCM2025.htm'
UK='https://www.gov.uk/government/statistics/offender-management-statistics-quarterly-april-to-june-2026'
FR='https://www.justice.gouv.fr/documentation/etudes-et-statistiques/statistiques-mensuelles-population-detenue-ecrouee-11'
MAD='https://datos.gob.es/es/catalogo/a13002908-poblacion-reclusa-por-centros-penitenciarios-nacionalidad-y-sexo'
HIST='https://www.interior.gob.es/opencms/es/archivos-y-documentacion/documentacion-y-publicaciones/anuarios-y-estadisticas/'
EU='https://ec.europa.eu/eurostat/databrowser/view/'
TOP=['Homicidio y sus formas','Lesiones','Contra la libertad','Torturas e integridad moral','Contra la libertad e indemnidad sexuales','Contra las relaciones familiares','Contra el patrimonio y el orden socioeconómico','Contra la seguridad colectiva','Falsedades','Contra la Administración Pública','Contra la Administración de Justicia','Contra el orden público','Resto de delitos']

def append_expanded(raw,sets,add,jsds,euro_table,hist,nat,country_codes,pct,rate):
    p=raw/'expanded'
    def csvread(name,sep=','):
        with (p/name).open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f,delimiter=sep))
    def write(id,title,description,source,rows,dims,nums,notes,time='anio',cross=None,step=1):
        add(id,title,description,source,rows,dims,nums,notes,time)
        if cross:sets[-1]['cross']=cross
        if time=='mes_indice':sets[-1]['timeStep']=step
    counts={'total':'Personas','hombres':'Hombres','mujeres':'Mujeres','pct_mujeres':'% mujeres'}
    # Spain historical: only complete workbooks with sums consistent with national series.
    history=[]
    for file in sorted(p.glob('es_*.xlsx')):
        y=int(file.stem.split('_')[1]);w=openpyxl.load_workbook(file,read_only=True,data_only=True)
        sh=w['TABLA 4-1-14'];rr=[]
        for r in sh.values:
            if not isinstance(r[0],str) or r[0] in ('Total','Unión Europea'):continue
            values=[v for v in r[1:] if isinstance(v,(int,float))]
            if len(values)!=6:continue
            h,m,t=map(int,[values[0],values[2],values[4]])
            assert h+m==t,(y,r)
            rr.append(dict(anio=y,nacionalidad=r[0],hombres=h,mujeres=m,total=t))
        total=next(r['extranjeros'] for r in hist if r['anio']==y)
        assert sum(r['total'] for r in rr)==total,(y,total)
        for r in rr:r['pct_extranjeros']=pct(r['total'],total);r['pct_mujeres']=pct(r['mujeres'],r['total'])
        history+=rr
    for r in csvread('es_nacionalidad_pdf_2020_2022_2023.csv'):
        y=int(r['anio']);h,m,t=(int(r[k]) for k in ('hombres','mujeres','total'))
        assert h+m==t
        total=next(z['extranjeros'] for z in hist if z['anio']==y)
        history.append(dict(anio=y,nacionalidad=r['nacionalidad'],hombres=h,mujeres=m,total=t,pct_extranjeros=pct(t,total),pct_mujeres=pct(m,t)))
    combined=sorted(history+nat,key=lambda r:(r['anio'],r['nacionalidad']))
    years=sorted({r['anio'] for r in combined})
    for y in years:
        assert sum(r['total'] for r in combined if r['anio']==y)==next(z['extranjeros'] for z in hist if z['anio']==y)
    write('es_nacionalidad_ampliada','España · nacionalidad × sexo (histórico ampliado)',f'Cortes verificados: {", ".join(map(str,years))}; anuario, tabla 4-1-14.',HIST,combined,['nacionalidad'],{**counts,'pct_extranjeros':'% del stock extranjero'},'Stocks nacionales, 31 diciembre. Otra es residual y puede cambiar de composición (especialmente 2022); comprobar rupturas antes de interpretar el cambio. 2020–2023: XLSX de 2021 y transcripción de las tablas PDF 2020, 2022, 2023. No se imputan años no recuperados.')
    # Census publication exact top 20; no extrapolation to missing nationalities.
    census=[]
    for r in csvread('ine_censo_2026_nacionalidades.csv'):
        for y in (2025,2026):census.append(dict(anio=y,nacionalidad=r['nacionalidad'],residentes=int(r[str(y)])))
    write('ine_censo_nacionalidad','España · INE Censo, 20 nacionalidades principales','Censo anual, 1 enero 2025 y 2026; 20 nacionalidades más numerosas en 2026.',CENSO,census,['nacionalidad'],{'residentes':'Residentes de esa nacionalidad'},'Solo grupos publicados en la tabla de la nota de prensa; no total de extranjeros. No se infiere población nacida fuera.')
    pop,_=jsds('migr_pop1ctz_es_extended')
    pindex={(r['citizen'],int(r['time'])):r['value'] for r in pop}
    cindex={(r['nacionalidad'],r['anio']):r['residentes'] for r in census}
    matched=[]
    for r in combined:
        if r['nacionalidad'] not in country_codes:continue
        y=r['anio']+1
        den=cindex.get((r['nacionalidad'],y))
        if den is None:den=pindex.get((country_codes[r['nacionalidad']],y))
        matched.append(dict(**r,residentes=den,ratio_stock_residentes=rate(r['total'],den)))
    write('es_residentes_ampliado','España · stock y residentes (denominadores ampliados)','Anuario + Eurostat migr_pop1ctz y Censo INE 2025/26 cuando existe correspondencia literal.',CENSO,matched,['nacionalidad'],{**counts,'residentes':'Residentes, 1 enero siguiente','ratio_stock_residentes':'Stock / 100.000 residentes'},'No es riesgo de encarcelamiento ni tasa de delincuencia. El numerador puede incluir no residentes; no hay ajuste por edad o sexo. Censo preferido para los 20 grupos de su publicación; el resto Eurostat. Ausencias sin imputar.')
    general=[dict(anio=y,nacionales=n,extranjeros=f,total=t) for y,n,f,t in [(2025,42216326,6911971,49128297),(2026,42340488,7278134,49618622)]]
    rr=[]
    for a in general:
        h=next(r for r in hist if r['anio']==a['anio']-1)
        rr.append(dict(anio=h['anio'],total=h['total'],nacionales=h['nacionales'],extranjeros=h['extranjeros'],residentes=a['total'],residentes_nacionales=a['nacionales'],residentes_extranjeros=a['extranjeros'],pct_extranjeros=pct(h['extranjeros'],h['total']),pct_residentes_extranjeros=pct(a['extranjeros'],a['total']),ratio_stock_residentes_extranjeros=rate(h['extranjeros'],a['extranjeros']),ratio_stock_residentes_nacionales=rate(h['nacionales'],a['nacionales'])))
    write('es_censo_stock','España · stock y censo 2024–2025','Anuario nacional 31 diciembre y Censo INE al 1 enero siguiente.',CENSO,rr,[],{'total':'Reclusos totales (31 dic.)','nacionales':'Reclusos nacionales','extranjeros':'Reclusos extranjeros','residentes':'Residentes (Censo, 1 enero siguiente)','residentes_nacionales':'Residentes nacionales','residentes_extranjeros':'Residentes extranjeros','pct_extranjeros':'% extranjeros entre reclusos','pct_residentes_extranjeros':'% extranjeros entre residentes','ratio_stock_residentes_extranjeros':'Stock extranjero / 100.000 residentes extranjeros','ratio_stock_residentes_nacionales':'Stock nacional / 100.000 residentes nacionales'},'Cocientes descriptivos, no tasas de delincuencia ni riesgos individuales; universos no idénticos.')
    # INE judicial offences, not persons; 13 disjoint main groups verified against total.
    def series(name):
        d={}
        for s in json.loads((p/name).read_text(encoding='utf-8')):
            a=s['Nombre'].split('. '); assert a[0]=='Total Nacional' and a[1]=='Dato base'
            for r in s['Data']:
                if r.get('Secreto') or r['Valor'] is None:continue
                v=r['Valor'];assert v>=0 and int(v)==v
                key=(r['Anyo'],a[2],a[3]);assert key not in d;d[key]=int(v)
        return d
    D=series('ine_49050.json'); B=series('ine_25998.json')
    rr=[]; detail=[]; sex=[]
    for y in sorted({k[0] for k in D}):
        eu='País de la UE28 sin España' if y<2020 else 'País de la UE27_2020 sin España'
        rest='País de Europa menos UE28' if y<2020 else 'País de Europa menos UE27_2020'
        mapping={'Española':['Española'],'Europa (sin España)':[eu,rest],'África':['De Africa'],'América':['De América'],'Asia':['De Asia'],'Oceanía':['De Oceanía']}
        total=D[y,'Delitos','Total']
        assert sum(D[y,k,'Total'] for k in TOP)==total==B[y,'Delitos','Total']
        for delito in sorted({k[1] for k in D if k[0]==y}):
            v=D.get((y,delito,'Total'))
            if v is None:continue
            national=[]
            for name,components in mapping.items():
                if any((y,delito,c) not in D for c in components):continue
                n=sum(D[y,delito,c] for c in components)
                national.append(dict(anio=y,delito=delito,nacionalidad=name,infracciones=n,pct_delito_en_grupo=pct(n,sum(D[y,'Delitos',c] for c in components)),pct_grupo_en_delito=pct(n,v)))
            if len(national)==len(mapping):assert sum(z['infracciones'] for z in national)==v,(y,delito)
            detail+=national
            if delito in TOP:
                rr+=national
                h=B[y,delito,'Hombres'];m=B[y,delito,'Mujeres'];assert h+m==v
                sex.append(dict(anio=y,delito=delito,hombres=h,mujeres=m,total=v,pct_mujeres=pct(m,v)))
        for name,components in mapping.items():
            assert sum(z['infracciones'] for z in rr if z['anio']==y and z['nacionalidad']==name)==sum(D[y,'Delitos',c] for c in components)
    nums={'infracciones':'Infracciones inscritas','pct_delito_en_grupo':'% de las infracciones del grupo de nacionalidad','pct_grupo_en_delito':'% de las infracciones del tipo delictivo'}
    warning='Infracciones asociadas a condenas firmes registradas en el año, no personas, ni stock, ni delitos denunciados. Una misma persona puede tener varias infracciones. Europa incluye UE y resto de Europa sin España; se armoniza el cambio UE28→UE27 en 2020. Algunas tablas relacionadas del INE tienen avisos de revisión; este conjunto usa Anuario 49050 y controles de totales. Comprobar la revisión oficial antes de publicar.'
    write('ine_delitos_nacion','España · INE delitos × grupo de nacionalidad','2013–2025, 13 categorías principales mutuamente excluyentes; tabla 49050.',INE+'49050',rr,['delito','nacionalidad'],nums,warning,cross={'dims':['delito','nacionalidad'],'metric':'infracciones','unit':'infracciones'})
    write('ine_delitos_detalle','España · INE delitos detallados × nacionalidad','2013–2025; jerarquía original de delitos y subtipos.',INE+'49050',detail,['delito','nacionalidad'],nums,warning+' Los delitos padre y subtipos solapan: no sumarlos ni hacer χ² con esta tabla.')
    write('ine_delitos_sexo','España · INE delitos × sexo','2013–2025, 13 categorías principales sin doble recuento; tabla 25998.',INE+'25998',sex,['delito'],{'total':'Infracciones','hombres':'Infracciones, hombres','mujeres':'Infracciones, mujeres','pct_mujeres':'% de infracciones atribuidas a mujeres'},warning)
    rr=[]
    for r in csvread('ine_condenados_nota2025.csv'):
        y,h,m,t=(int(r[k]) for k in ('anio','hombres','mujeres','total'));assert h+m==t
        rr.append(dict(anio=y,hombres=h,mujeres=m,total=t,pct_mujeres=pct(m,t)))
    write('ine_condenados_nota','España · INE personas adultas condenadas','2021–2025: serie publicada en nota oficial de 2025.',NOTA,rr,[],counts,'Personas adultas con sentencia firme registrada. No stock penitenciario; no sumar a infracciones. La tabla 25698 está bajo revisión y no se integra.')
    # Fiscalía: secondary publication of SGIP data, compare without merging or correcting.
    rr=[]
    for r in csvread('fiscalia_memoria2026_extranjeros.csv'):
        y=int(r['anio']);t=int(r['total_publicado']);f=int(r['extranjeros_publicado'])
        h=next(z for z in hist if z['anio']==y)
        rr.append(dict(anio=y,total_fiscalia=t,extranjeros_fiscalia=f,pct_fiscalia=float(r['porcentaje_publicado']),total_anuario=h['total'],extranjeros_anuario=h['extranjeros'],diferencia_total=t-h['total'],diferencia_extranjeros=f-h['extranjeros']))
    write('es_auditoria_fiscalia','España · auditoría Fiscalía vs Anuario','Memoria FGE 2026, 2014–2025, comparación con anuario 2025.', 'https://www.fiscal.es/memorias/memoria2026/FISCALIA_SITE/capitulo_III/cap_III_15_3.html',rr,[],{k:k.replace('_',' ') for k in rr[0] if k!='anio'},'La Fiscalía reproduce SGIP, no es una muestra independiente. Las discrepancias de 2018, 2020 y 2025 se mantienen tal como figuran en el cuadro de extranjeros. En 2025 el propio texto da 62.398, pero el cuadro da 62.938. Usar Anuario como serie primaria; no promediar ni corregir silenciosamente.')
    # Madrid: published December counts by centre, nationally Spanish/foreign.
    mr={}
    keys={'Hombres reclusos de nacionalidad extranjera':'hombres_extranjeros','Mujeres reclusas de nacionalidad extranjera':'mujeres_extranjeras','Población reclusa de nacionalidad española':'nacionales','Población reclusa de nacionalidad extranjera':'extranjeros'}
    for r in csvread('madrid.csv',';'):
        concepto=r['Concepto'];v=r['Valor'].strip();n=int(v) if v.isdigit() else None
        for start,k in keys.items():
            if concepto.casefold()==('total '+start).casefold():center='Comunidad de Madrid (total)'
            elif concepto.startswith(start+' en '):center=concepto[len(start+' en '):].removeprefix('el ')
            else:continue
            mr.setdefault((int(r['Año']),center),{})[k]=n
    rr=[]
    for (y,c),v in sorted(mr.items()):
        n,f=v.get('nacionales'),v.get('extranjeros');h,m=v.get('hombres_extranjeros'),v.get('mujeres_extranjeras')
        t=n+f if n is not None and f is not None else None
        if h is not None and m is not None and f is not None:assert h+m==f,(y,c,v)
        rr.append(dict(anio=y,centro=c,nacionales=n,extranjeros=f,hombres_extranjeros=h,mujeres_extranjeras=m,total=t,pct_extranjeros=pct(f,t),pct_mujeres_extranjeras=pct(m,f)))
    write('madrid_centros','Madrid · nacionalidad y sexo por centro','Diciembre 2007–2025; ciudadanía española/extranjera, y sexo solo de población extranjera.',MAD,rr,['centro'],{k:k.replace('_',' ') for k in rr[0] if k not in ('anio','centro')},'Datos por centro de ubicación, no residencia. No sumar el total regional con centros. Guiones de la fuente se conservan como ausentes.')
    # UK ODS: decode national official table without external dependencies.
    ns={'t':'urn:oasis:names:tc:opendocument:xmlns:table:1.0','p':'urn:oasis:names:tc:opendocument:xmlns:text:1.0'}
    t='{'+ns['t']+'}'; xml=ET.fromstring(zipfile.ZipFile(p/'uk_population.ods').read('content.xml'))
    tables={s.get(t+'name'):[[' '.join(''.join(i.itertext()) for i in c.findall('p:p',ns)) for c in r] for r in s.findall('t:table-row',ns)] for s in xml.findall('.//t:table',ns)}
    def ukint(v):return int(v.replace(',','')) if re.fullmatch(r'[0-9,]+',v) else None
    def mid(s):
        words=s.split();mo={'Jan':1,'Feb':2,'Mar':3,'Apr':4,'May':5,'June':6,'July':7,'Aug':8,'Sept':9,'Oct':10,'Nov':11,'Dec':12}[words[1]]
        return int(words[2])*12+mo-1
    rr=[]
    for r in tables['Table_1_Q_12'][5:]:
        if len(r)<5 or ukint(r[2]) is None:continue
        n,h,m=map(ukint,r[2:5]);assert h+m==n
        rr.append(dict(anio=2026,region=r[0],nacionalidad=r[1],total=n,hombres=h,mujeres=m,pct_mujeres=pct(m,n)))
    assert sum(r['total'] for r in rr)==87712
    write('uk_nacionalidad','Inglaterra y Gales · nacionalidad × sexo','30 septiembre 2026, tabla 1.Q.12; categorías originales inglesas.',UK,rr,['region','nacionalidad'],counts,'Inglaterra y Gales, no Reino Unido completo. Stock a 30/09/2026; incluye ciudadanía no registrada, británicos y no británicos.')
    rr=[]
    tab=tables['Table_1_Q_9'];dates=tab[4][2:7]
    for r in tab[5:]:
        if len(r)<7 or r[0]=='All nationalities' or r[1]=='All custody types':continue
        for date,value in zip(dates,r[2:7]):
            n=ukint(value);assert n is not None;rr.append(dict(mes_indice=mid(date),nacionalidad=r[0],situacion=r[1],total=n))
    assert sum(r['total'] for r in rr if r['mes_indice']==mid(dates[-1]))==87712
    write('uk_nac_situacion','Inglaterra y Gales · nacionalidad × situación procesal','Trimestres 30/09/2025–30/09/2026, tabla 1.Q.9.',UK,rr,['nacionalidad','situacion'],{'total':'Personas'},'Grupos disjuntos, incluye no criminal prisoners y nacionalidad no registrada. No son condenas del trimestre.',time='mes_indice',cross={'dims':['nacionalidad','situacion'],'metric':'total','unit':'personas'},step=3)
    for num,slug,title,dim in [(1,'uk_mensual','sexo, edad y situación','situacion'),(3,'uk_preventivos_delito','preventivos sin juicio × delito','delito'),(4,'uk_sin_pena_delito','condenados sin sentencia de pena × delito','delito'),(5,'uk_penados_delito','penados × delito','delito')]:
        tab=tables[f'Table_1_Q_{num}']; dates=[s for s in tab[4][3:] if re.fullmatch(r'\d{1,2} \w+ \d{4}',s)]
        rr=[]
        for r in tab[5:]:
            if len(r)<3+len(dates):continue
            for d,v in zip(dates,r[3:3+len(dates)]):
                n=ukint(v)
                if n is not None:rr.append(dict(mes_indice=mid(d),sexo=r[0],edad=r[1],**{dim:r[2]},total=n))
        write(slug,'Inglaterra y Gales · '+title,f'Tabla 1.Q.{num}, septiembre 2025–septiembre 2026.',UK,rr,['sexo','edad',dim],{'total':'Personas'},'Totales y categorías originales pueden solaparse. Fijar edad y sexo; no sumar marginales. Sin cruce con nacionalidad específica.',time='mes_indice',step=1 if num==1 else 3)
    # France: monthly snapshot workbook includes rolling 25-month series, newest release wins on overlaps.
    monthly={}
    for file in sorted(p.glob('fr_month_*.xlsx'),key=lambda f:datetime.datetime.strptime(f.stem.split('_')[-1],'%d%m%Y')):
        w=openpyxl.load_workbook(file,read_only=True,data_only=True)
        for tab in ('Tab2','Tab4'):w[tab].reset_dimensions()
        nd={r[0]:r[3]+r[6] for r in w['Tab4'].values if len(r)>=7 and isinstance(r[0],str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}',r[0]) and all(isinstance(r[i],(int,float)) for i in (3,6))}
        for r in w['Tab2'].values:
            if len(r)<5 or not isinstance(r[0],str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',r[0]):continue
            d,pr,cp,co,total=r[:5];assert pr+cp+co==total
            y,m,*_=map(int,d.split('-'));non=nd.get(d)
            monthly[y*12+m-1]=dict(mes_indice=y*12+m-1,preventivos=pr,condenados_preventivos=cp,condenados=co,detenidos=total,no_detenidos=non,bajo_ecrou=total+non if non is not None else None,pct_preventivos=pct(pr,total))
    rr=[monthly[k] for k in sorted(monthly)];assert rr[-1]['detenidos']==91511 and rr[-1]['bajo_ecrou']==109247
    write('fr_mensual','Francia · serie mensual detenidos y écroués','Tablas 2 y 4; 1 del mes, versión más reciente por corte.',FR,rr,[],{k:k.replace('_',' ') for k in rr[0] if k!='mes_indice'},'Francia metropolitana y ultramar. PR = prevenus, CP = condenados-preventivos, CO = condenados; no detenidos = DDSE + PENH. Stock no flujo.',time='mes_indice')
    # Eurostat judicial persons: different stages in separate panels.
    for code,title,dim in [('crim_just_ctz','ciudadanía',{'citizen':'ciudadania'}),('crim_just_sex','sexo',{'sex':'sexo'}),('crim_just_age','edad',{'age':'edad'})]:
        euro_table(code,'Europa · personas investigadas / procesadas / condenadas por '+title,{'leg_stat':'situacion',**dim})
        sets[-1]['notes']='Personas en diferentes etapas de la justicia penal; no son stock penitenciario. Fija la etapa (suspected, prosecuted, convicted) y jurisdicción. No sumar etapas ni totales con sus componentes. Definiciones y sistemas de justicia nacionales pueden diferir.'
    # ESS ronda 11, España: microdatos (una fila = una persona encuestada). Único conjunto con inferencia muestral.
    ess_dir=raw/'ess'
    dic=json.loads((ess_dir/'ess11_es_diccionario.json').read_text(encoding='utf-8'))
    with (ess_dir/'ess11_es.csv').open(encoding='utf-8',newline='') as f:ess_rows=list(csv.DictReader(f))
    cats=[v for v in dic['variables'] if v['type']=='cat'];numv=[v for v in dic['variables'] if v['type']=='num']
    def cell(v,x):
        if x in ('NA',''):return None
        if v['type']=='num':
            y=float(x);return int(y) if y==int(y) else y
        assert x in v['levels'],(v['k'],x);return x
    ess=[{v['k']:cell(v,r[v['k']]) for v in cats+numv} for r in ess_rows]
    assert len(ess)==dic['n']==1844
    unit=lambda v:' ('+v['unit']+')' if v.get('unit') and '('+v['unit']+')' not in v['l'] else ''
    write('ess11_es','España · European Social Survey, ronda 11 (microdatos, subconjunto docente)','1.844 personas de 15 o más años de España, ESS ronda 11 (2023); una fila = una persona encuestada. Cita: European Social Survey European Research Infrastructure (ESS ERIC) (2025). ESS round 11 - 2023. Social inequalities in health, Gender in contemporary Europe. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11-2023.','https://doi.org/10.21338/ess11-2023',ess,[v['k'] for v in cats],{v['k']:v['l']+unit(v) for v in numv},'Muestra SIN ponderar y sin variables de diseño (estrato, conglomerado, pesos dweight/pspwght/anweight): los p-valores asumen muestreo aleatorio simple y son optimistas si el diseño es por conglomerados; no estiman parámetros poblacionales. Subconjunto docente recodificado (no es el archivo oficial); recodificación no contrastada con el original. Datos adaptados de ESS Round 11, CC BY-NC-SA 4.0. Véase docs/ess11.md.',time=None)
    sets[-1]['survey']={'weights':False,'design':False,'doi':'10.21338/ess11-2023','license':'CC BY-NC-SA 4.0'}
    sets[-1]['labels']={v['k']:v['l'] for v in cats}
    sets[-1]['levels']={v['k']:v['levels'] for v in cats}
