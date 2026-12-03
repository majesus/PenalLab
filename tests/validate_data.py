import json, csv, pathlib, math
root=pathlib.Path(__file__).resolve().parents[1]
sets=json.loads((root/'data/processed/catalog.json').read_text(encoding='utf-8'))
byid={s['id']:s for s in sets}
assert len(byid)==len(sets)==38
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
ess=byid['ess11_es'];dic={v['k']:v for v in json.loads((root/'data/raw/ess/ess11_es_diccionario.json').read_text(encoding='utf-8'))['variables']}
drows=list(csv.DictReader((root/'data/raw/ess/ess11_es_diccionario.csv').open(encoding='utf-8-sig')))
assert len(ess['rows'])==1844 and ess['survey']['weights'] is False and ess['time'] is None
for d in drows:
    k=d['variable']
    if k=='id':continue
    vals=[r.get(k) for r in ess['rows']];ok=[v for v in vals if v is not None]
    assert len(ok)==int(d['n_validos']) and len(vals)-len(ok)==int(d['n_perdidos']),(k,len(ok))
    v=dic[k]
    if v['type']=='num':assert all(v['lo']<=x<=v['hi'] for x in ok),(k,min(ok),max(ok))
    else:assert set(ok)<=set(v['levels']),k
cut=lambda a:'16-29' if a<30 else '30-44' if a<45 else '45-59' if a<60 else '60-74' if a<75 else '75+'
assert all((r['edad'] is None)==(r['edad_t'] is None) and (r['edad'] is None or cut(r['edad'])==r['edad_t']) for r in ess['rows'])
print('Validación de datos superada:',len(sets),'conjuntos,',sum(len(s['rows']) for s in sets),'filas.')
