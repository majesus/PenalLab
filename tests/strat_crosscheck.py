"""Contrasta Mantel-Haenszel, Breslow-Day (Tarone) y razon de riesgos agrupada de PenalLab con statsmodels.
Uso: python tests/strat_crosscheck.py   (requiere numpy y statsmodels, solo para esta verificacion)"""
import json, subprocess, pathlib
import numpy as np
from statsmodels.stats.contingency_tables import StratifiedTable
root = pathlib.Path(__file__).resolve().parents[1]
rng = np.random.default_rng(20261203)
cases = []
for k, scale in [(2, 50), (5, 200), (12, 1000), (30, 3000), (8, 40)]:
    for _ in range(6):
        n1 = rng.integers(scale, 5 * scale, k); n0 = rng.integers(scale, 5 * scale, k)
        p1 = rng.uniform(.02, .4); p0 = rng.uniform(.02, .4)
        a = rng.binomial(n1, p1); c = rng.binomial(n0, p0)
        cases.append([[int(a[i]), int(n1[i] - a[i]), int(c[i]), int(n0[i] - c[i])] for i in range(k)])
# casos extremos tipo prision: sucesos raros, denominadores grandes
for _ in range(10):
    k = int(rng.integers(3, 25)); n1 = rng.integers(10**5, 10**7, k); n0 = rng.integers(10**6, 5 * 10**7, k)
    a = rng.binomial(n1, rng.uniform(1e-4, 4e-3)); c = rng.binomial(n0, rng.uniform(5e-5, 1e-3))
    cases.append([[int(a[i]), int(n1[i] - a[i]), int(c[i]), int(n0[i] - c[i])] for i in range(k)])
# datos reales: tablas pais-anio de eu_panel (presos extranjeros/nacionales frente a residentes)
cat = json.load(open(root / 'data/processed/catalog.json', encoding='utf-8'))
panel = next(x for x in cat if x['id'] == 'eu_panel')['rows']
for yr in (2019, 2022, 2024):
    t = []
    for r in panel:
        if r['anio'] != yr: continue
        v = [r['extranjeros'], r['residentes_extranjeros_o_apatridas'], r['nacionales'], r['residentes_nacionales']]
        if any(x is None for x in v): continue
        b, d = v[1] - v[0], v[3] - v[2]
        if b < 0 or d < 0 or v[0] == 0 or v[2] == 0: continue
        t.append([int(v[0]), int(b), int(v[2]), int(d)])
    if len(t) > 3: cases.append(t)
open('/tmp/strat_cases.json', 'w').write(json.dumps(cases))
js = json.loads(subprocess.check_output(['node', '-e', """
const S=require('./assets/stats.js');const P=(globalThis.PenalStats);
const c=JSON.parse(require('fs').readFileSync('/tmp/strat_cases.json'));
console.log(JSON.stringify(c.map(t=>{const r=P.mantelHaenszel(t);return {or:r.or,orCI:r.orCI,rr:r.rr,rrCI:r.rrCI,cmh:r.cmh,bd:r.breslowDay}})))"""], cwd=root))
worst = 0.0
def chk(name, a, b, tol=1e-9):
    global worst
    d = abs(a - b) / max(1, abs(b)); worst = max(worst, d)
    assert d <= tol, (name, a, b)
for i, (t, r) in enumerate(zip(cases, js)):
    tabs = [np.array([[x[0], x[1]], [x[2], x[3]]]) for x in t]
    st = StratifiedTable(tabs)
    chk(f'{i} or', r['or'], st.oddsratio_pooled)
    lo, hi = st.oddsratio_pooled_confint(); chk(f'{i} orlo', r['orCI'][0], lo); chk(f'{i} orhi', r['orCI'][1], hi)
    chk(f'{i} rr', r['rr'], st.riskratio_pooled)
    # statsmodels no ofrece IC de la razon de riesgos agrupada: se compara con una implementacion independiente
    # de la varianza de Greenland y Robins (1985): sum[(n1 n0 m1 - a c N)/N^2] / (sum[a n0/N] * sum[c n1/N])
    A = np.array([x[0] for x in t], float); Bv = np.array([x[1] for x in t], float); C = np.array([x[2] for x in t], float); D = np.array([x[3] for x in t], float)
    N1 = A + Bv; N0 = C + D; N = N1 + N0; M1 = A + C
    num = (A * N0 / N).sum(); den = (C * N1 / N).sum(); se = np.sqrt(((N1 * N0 * M1 - A * C * N) / N**2).sum() / (num * den))
    chk(f'{i} rrlo', r['rrCI'][0], np.exp(np.log(num / den) - 1.959963984540054 * se)); chk(f'{i} rrhi', r['rrCI'][1], np.exp(np.log(num / den) + 1.959963984540054 * se))
    for corr, key in [(True, ''), (False, 'SinCorreccion')]:
        res = st.test_null_odds(correction=corr)
        chk(f'{i} cmh{key}', r['cmh']['stat' if corr else 'statSinCorreccion'], res.statistic)
        chk(f'{i} cmh p{key}', r['cmh']['p' if corr else 'pSinCorreccion'], res.pvalue, 1e-7)
    if r['bd']:
        a = st.test_equal_odds(adjust=False); b = st.test_equal_odds(adjust=True)
        chk(f'{i} bd', r['bd']['stat'], a.statistic, 1e-7); chk(f'{i} bd tarone', r['bd']['tarone'], b.statistic, 1e-6)
        chk(f'{i} bd p', r['bd']['p'], a.pvalue, 1e-6); chk(f'{i} bd p tarone', r['bd']['pTarone'], b.pvalue, 1e-6)
print(f'Verificacion superada: {len(cases)} conjuntos de tablas 2x2xK; maxima diferencia relativa {worst:.2e}')
