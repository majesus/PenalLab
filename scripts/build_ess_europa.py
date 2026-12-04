"""Genera data/processed/ess11_europa.js a partir de data/ess_europa/ess11_europa.csv.

Formato columnar compacto: las columnas categóricas se guardan como índice de `levels`
(-1 = vacío); las numéricas, como número o null. La aplicación lo expande de forma diferida
(assets/app.js, `expandColumnar`) la primera vez que se usa el conjunto.
Uso: python3 scripts/build_ess_europa.py
"""
import csv, json, pathlib
root = pathlib.Path(__file__).resolve().parents[1]
src = root / 'data/ess_europa'
ID_COLS = {'cntry', 'idno', 'id'}
DESIGN = ['anweight', 'psu', 'stratum']

dic = {r['variable']: r for r in csv.DictReader((src / 'diccionario_ess11_europa.csv').open(encoding='utf-8-sig'))}
with (src / 'ess11_europa.csv').open(encoding='utf-8-sig', newline='') as f:
    raw = list(csv.DictReader(f))
assert len(raw) == 50116, len(raw)

cats = [k for k, v in dic.items() if v['tipo'] == 'categórica' and k != 'cntry']
nums = [k for k, v in dic.items() if v['tipo'] == 'numérica' and k not in DESIGN]
levels = {}
for k in cats:
    lv = [x.strip() for x in dic[k]['valores_o_niveles'].split('|')]
    found = {r[k] for r in raw if r[k] != ''}
    assert found <= set(lv), (k, found - set(lv))
    levels[k] = lv
countries = sorted({r['cntry'] for r in raw})
assert len(countries) == 30, countries
levels['pais'] = countries

dims = ['pais'] + cats
cols = dims + nums + DESIGN
def cell(k, r):
    if k == 'pais':
        return levels['pais'].index(r['cntry'])
    x = r[k]
    if k in cats:
        return levels[k].index(x) if x != '' else -1
    if x == '':
        return None
    y = float(x)
    return int(y) if y == int(y) else (y if k == 'anweight' else round(y, 6))  # el peso conserva toda la precisión del archivo oficial
data = [[cell(k, r) for k in cols] for r in raw]

labels = {k: dic[k]['etiqueta'] for k in cats}
labels['pais'] = 'País'
unit = {'dosprt': ' (días)', 'netustm': ' (min)', 'nwspol': ' (min)'}
numlabels = {k: dic[k]['etiqueta'] + unit.get(k, '') for k in nums}

meta = {
    'id': 'ess11_europa',
    'title': 'Encuesta Social Europea (ESS) · Ronda 11, microdatos de 30 países',
    'description': '50.116 personas de 15 o más años de 30 países (ESS ronda 11, 2023–2024); una fila = una persona encuestada. Edición 4.2 del archivo integrado, con pesos y diseño muestral (anweight, psu, stratum). Cita de los datos: European Social Survey European Research Infrastructure (ESS ERIC) (2026). ESS11 integrated file, edition 4.2 [Data set]. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11e04_2.',
    'source': 'https://doi.org/10.21338/ess11e04_2',
    'dims': dims, 'nums': numlabels, 'labels': labels, 'levels': levels, 'time': None,
    'notes': 'Estimaciones puntuales con el peso de análisis anweight (= pspwght × pweight) y errores típicos de diseño por linealización de Taylor (estratos y conglomerados del archivo oficial). Los contrastes del módulo «Inferencia» (t de Welch, ANOVA, χ², correlación) son del muestreo aleatorio simple, sin ponderar: son optimistas y no incorporan el diseño. Los valores perdidos de cada variable se recodifican según el codebook (diccionario en data/ess_europa/diccionario_ess11_europa.csv). Datos adaptados de ESS11 e04.2, CC BY-NC-SA 4.0. Véase docs/ess11.md.',
    'survey': {'weights': True, 'design': True, 'weight': 'anweight', 'psu': 'psu', 'stratum': 'stratum',
               'doi': '10.21338/ess11e04_2', 'license': 'CC BY-NC-SA 4.0', 'edition': '4.2'},
    'cols': cols,
}
out = root / 'data/processed/ess11_europa.js'
head = json.dumps(meta, ensure_ascii=False, separators=(',', ':'))
body = ',\n'.join(json.dumps(r, separators=(',', ':')) for r in data)
out.write_text('(window.PENAL_DATA=window.PENAL_DATA||[]).push(Object.assign(' + head + ',{data:[\n' + body + '\n]}));\n', encoding='utf-8')
print(out, out.stat().st_size, 'bytes', len(data), 'filas', len(cols), 'columnas')
