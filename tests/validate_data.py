import json, csv, pathlib, math
root=pathlib.Path(__file__).resolve().parents[1]
sets=json.loads((root/'data/processed/catalog.json').read_text(encoding='utf-8'))
byid={s['id']:s for s in sets}
assert len(byid)==len(sets)==37
assert len({r['pais'] for r in byid['eu_panel']['rows']})==41
for s in sets:
    rr=list(csv.DictReader((root/'data/processed'/f"{s['id']}.csv").open(encoding='utf-8-sig')))
    assert len(rr)==len(s['rows'])
    for r in s['rows']:
        for k in s['nums']:
            v=r.get(k)
            assert v is None or isinstance(v,(int,float)) and math.isfinite(v),(s['id'],k,v)
for y,n in [(2024,19339),(2025,20871)]:
    rr=[r for r in byid['es_nacionalidad']['rows'] if r['anio']==y]
    assert sum(r['total'] for r in rr)==n
    assert all(r['hombres']+r['mujeres']==r['total'] for r in rr)
assert byid['es_serie']['rows'][-1]['total']==62398
assert byid['es_serie']['rows'][-1]['extranjeros']==20871
assert byid['fr_detenidos']['rows'][-1]['total']==86140
assert byid['fr_detenidos']['rows'][-1]['extranjeros']==21269
assert len([r for r in byid['es_residentes']['rows'] if r['residentes'] is not None])==21
assert all(r['nacionalidad']!='Otra' for r in byid['es_residentes']['rows'])
for y in range(2020,2026):
    rows=[r for r in byid['es_nacionalidad_ampliada']['rows'] if r['anio']==y]
    h=next(r for r in byid['es_serie']['rows'] if r['anio']==y)
    assert len(rows)==34
    assert sum(r['total'] for r in rows)==h['extranjeros']
    assert all(r['hombres']+r['mujeres']==r['total'] for r in rows)
for y in range(2013,2026):
    rows=[r for r in byid['ine_delitos_nacion']['rows'] if r['anio']==y]
    rows2=[r for r in byid['ine_delitos_sexo']['rows'] if r['anio']==y]
    assert len(rows)==78 and len({(r['delito'],r['nacionalidad']) for r in rows})==78
    assert sum(r['infracciones'] for r in rows)==sum(r['total'] for r in rows2)
assert sum(r['infracciones'] for r in byid['ine_delitos_nacion']['rows'] if r['anio']==2025)==461224
assert sum(r['total'] for r in byid['uk_nacionalidad']['rows'])==87712
maxmonth=max(r['mes_indice'] for r in byid['uk_nac_situacion']['rows'])
assert sum(r['total'] for r in byid['uk_nac_situacion']['rows'] if r['mes_indice']==maxmonth)==87712
assert byid['fr_mensual']['rows'][-1]['detenidos']==91511
assert byid['fr_mensual']['rows'][-1]['bajo_ecrou']==109247
assert [r['anio'] for r in byid['es_auditoria_fiscalia']['rows'] if r['diferencia_total'] or r['diferencia_extranjeros']]==[2018,2020,2025]
tri={}
for r in byid['crim_pris_tri']['rows']:tri.setdefault((r['pais'],r['anio']),{})[r['situacion']]=r['valor']
for r in byid['eu_panel']['rows']:
    t=tri.get((r['pais'],r['anio']),{})
    if r['pct_preventivos'] is not None:
        assert abs(r['pct_preventivos']-100*t['Pre-trial']/(t['Pre-trial']+t['Sentence passed']))<1e-9,(r['pais'],r['anio'])
for r in byid['eu_panel']['rows']:
    n,f,t=r['nacionales'],r['extranjeros'],r['total']
    if n is not None and f is not None and t:
        assert abs(r['pct_extranjeros_conocidos']-100*f/(n+f))<1e-9
        assert abs(r['pct_ciudadania_desconocida']-100*(t-n-f)/t)<1e-9
        assert abs(r['pct_extranjeros']-100*f/t)<1e-9
    else:
        assert r['pct_extranjeros_conocidos'] is None or n is not None
assert all('p' not in (s.get('cross') or {}) for s in sets)
# --- ESS ronda 11, edición 4.2 (30 países): CSV oficial, diccionario y formato columnar de la aplicación ---
assert 'ess11_es' not in byid, 'ess11_es fue sustituido por ess11_europa'
ed=root/'data/ess_europa'
erows=list(csv.DictReader((ed/'ess11_europa.csv').open(encoding='utf-8-sig',newline='')))
edic={r['variable']:r for r in csv.DictReader((ed/'diccionario_ess11_europa.csv').open(encoding='utf-8-sig'))}
assert len(erows)==50116 and len({r['cntry'] for r in erows})==30
assert sum(r['cntry']=='ES' for r in erows)==1844
assert len({(r['cntry'],r['idno']) for r in erows})==len(erows)
assert set(erows[0])-set(edic)==set(),set(erows[0])-set(edic)
for k,d in edic.items():
    vals=[r[k] for r in erows];ok=[v for v in vals if v!='']
    assert len(ok)==int(d['n_validos']) and len(vals)-len(ok)==int(d['n_vacios']),(k,len(ok))
    if d['tipo']=='categórica' and k!='cntry':
        assert set(ok)<={x.strip() for x in d['valores_o_niveles'].split('|')},k
assert all(float(r['anweight'])>0 and r['psu']!='' and r['stratum']!='' for r in erows)
# anweight = pspwght × pweight se verificó contra el archivo oficial (docs/ess11_cotejo_archivo_oficial.md); aquí, los límites de rango:
rng={'ppltrst':(0,10),'lrscale':(0,10),'rlgdgr':(0,10),'imwbcnt':(0,10),'stflife':(0,10),'happy':(0,10),'likrisk':(0,6),'sclmeet':(1,7),'dosprt':(0,7),'polintr':(1,4),'health':(1,5),'wrclmch':(1,5),'ccrdprs':(0,10),'netustm':(0,1440),'nwspol':(0,1440),'edad':(15,90)}
for k,(lo,hi) in rng.items():
    assert all(lo<=float(r[k])<=hi for r in erows if r[k]!=''),k
cut=lambda a:'15-29' if a<30 else '30-44' if a<45 else '45-59' if a<60 else '60-74' if a<75 else '75+'
assert all((r['edad']=='')==(r['edad_t']=='') and (r['edad']=='' or cut(int(float(r['edad'])))==r['edad_t']) for r in erows)
# El formato columnar de la aplicación debe reproducir exactamente el CSV
txt=(root/'data/processed/ess11_europa.js').read_text(encoding='utf-8')
meta=json.loads(txt[txt.index('Object.assign(')+len('Object.assign('):txt.index(',{data:[')]);data=json.loads('['+txt[txt.index('{data:[')+len('{data:['):txt.rindex(']}));')]+']')
assert len(data)==len(erows) and meta['id']=='ess11_europa' and meta['survey']['design'] and meta['title'].startswith('Encuesta Social Europea (ESS) · ')
for cols_i,(row,src) in enumerate(zip(data,erows)):
    for j,k in enumerate(meta['cols']):
        v=row[j];c=src['cntry'] if k=='pais' else src[k]
        if k in meta['dims']:
            got=None if v<0 else meta['levels'][k][v];assert (got or '')==c,(cols_i,k,got,c)
        else:
            assert (v is None and c=='') or (v is not None and abs(float(c)-v)<=(1e-12 if k=='anweight' else 5e-7)),(cols_i,k,v,c)
print('Validación de datos superada:',len(sets),'conjuntos,',sum(len(s['rows']) for s in sets),'filas, más la ESS de 30 países (',len(erows),'personas).')
