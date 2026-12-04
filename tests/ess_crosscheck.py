"""Contrasta el motor estadístico de PenalLab (JS) con SciPy y statsmodels sobre ESS11. Uso: python tests/ess_crosscheck.py
Requiere numpy, scipy, pandas y statsmodels (solo para esta verificación; la aplicación no los necesita).
Incluye el estimador de diseño (media ponderada con IC de Taylor), contrastado con una implementación independiente en pandas."""
import json, subprocess, pathlib, math
import numpy as np, pandas as pd
from scipy import stats
from statsmodels.stats.oneway import anova_oneway
root = pathlib.Path(__file__).resolve().parents[1]
js = json.loads(subprocess.check_output(['node', str(root / 'tests/ess_dump.js')]))
full = pd.read_csv(root / 'data/ess_europa/ess11_europa.csv', encoding='utf-8-sig')
df = full[full['cntry'] == 'ES'].copy()  # los contrastes de muestreo aleatorio simple se contrastan sobre España
worst = 0.0
def chk(name, a, b, tol=1e-8):
    global worst
    rel = abs(a - b) / max(1e-12, abs(b)) if abs(b) > 1e-12 else abs(a - b)
    worst = max(worst, min(rel, abs(a - b)))
    assert abs(a - b) <= tol * max(1, abs(b)), (name, a, b)
for r in js['welch']:
    g = df[[r['x'], r['y']]].dropna(); a = g[g[r['x']] == r['a']][r['y']]; b = g[g[r['x']] == r['b']][r['y']]
    t = stats.ttest_ind(a, b, equal_var=False); ci = t.confidence_interval(0.95)
    for k, v in [('t', t.statistic), ('df', t.df), ('p', t.pvalue), ('diff', a.mean() - b.mean())]: chk('welch ' + r['y'] + ' ' + k, r[k], v)
    chk('welch ci lo', r['ci'][0], ci.low); chk('welch ci hi', r['ci'][1], ci.high)
    sp = math.sqrt(((len(a) - 1) * a.var(ddof=1) + (len(b) - 1) * b.var(ddof=1)) / (len(a) + len(b) - 2)); chk('d', r['d'], (a.mean() - b.mean()) / sp)
for r in js['anova']:
    g = df[[r['x'], r['y']]].dropna(); groups = [g[g[r['x']] == k][r['y']].values for k in r['keys']]
    f = stats.f_oneway(*groups); chk('F ' + r['x'] + r['y'], r['F'], f.statistic); chk('pF', r['p'], f.pvalue)
    w = anova_oneway(groups, use_var='unequal', welch_correction=True); chk('Fw', r['Fw'], w.statistic); chk('df2w', r['df2w'], w.df_denom); chk('pw', r['pw'], w.pvalue)
    N = sum(len(x) for x in groups); k = len(groups); ssw = sum(((x - x.mean()) ** 2).sum() for x in groups); gm = np.concatenate(groups).mean(); ssb = sum(len(x) * (x.mean() - gm) ** 2 for x in groups)
    chk('eta2', r['eta2'], ssb / (ssb + ssw))
    msw = ssw / (N - k); m = k * (k - 1) // 2; i = 0
    for a in range(k):
        for b in range(a + 1, k):
            t = (groups[a].mean() - groups[b].mean()) / math.sqrt(msw * (1 / len(groups[a]) + 1 / len(groups[b])))
            chk('pairwise', r['pairs'][i]['p'], min(1, 2 * stats.t.sf(abs(t), N - k) * m)); i += 1
for r in js['chi']:
    c = stats.chi2_contingency(np.array(r['m']), correction=False)
    chk('chi', r['chi'], c.statistic); chk('chi p', r['p'], c.pvalue); assert r['df'] == c.dof
    n = np.sum(r['m']); k = min(len(r['m']), len(r['m'][0])) - 1; chk('V', r['v'], math.sqrt(c.statistic / (n * k)))
    # SciPy no implementa la corrección de Bergsma (su `correction` es Yates); se reimplementa aparte desde la definición (Bergsma, 2013).
    R, C = np.array(r['m']).shape; phi2 = max(0.0, c.statistic / n - (R - 1) * (C - 1) / (n - 1)); Rt = R - (R - 1) ** 2 / (n - 1); Ct = C - (C - 1) ** 2 / (n - 1)
    chk('Vcorr (Bergsma)', r['vCorr'], math.sqrt(phi2 / min(Rt - 1, Ct - 1)))
for r in js['pearson']:
    g = df[[r['x'], r['y']]].dropna(); pr = stats.pearsonr(g[r['x']], g[r['y']]); ci = pr.confidence_interval(0.95)
    chk('r', r['r'], pr.statistic); chk('p', r['p'], pr.pvalue, 1e-7); chk('ci lo', r['ci'][0], ci.low, 1e-7); chk('ci hi', r['ci'][1], ci.high, 1e-7); assert r['n'] == len(g)
for r in js['binom']:
    b = stats.binomtest(r['k'], r['n'], r['p0']); ci = b.proportion_ci(method='exact'); w = b.proportion_ci(method='wilson')
    chk('binom p', r['p'], b.pvalue); chk('CP lo', r['ci'][0], ci.low); chk('CP hi', r['ci'][1], ci.high); chk('Wilson lo', r['wilson'][0], w.low, 1e-7); chk('Wilson hi', r['wilson'][1], w.high, 1e-7)
from statsmodels.stats.proportion import confint_proportions_2indep, test_proportions_2indep
for r in js['pdiff']:
    lo, hi = confint_proportions_2indep(r['k1'], r['n1'], r['k2'], r['n2'], method='newcomb'); chk('Newcombe lo', r['ci'][0], lo, 1e-7); chk('Newcombe hi', r['ci'][1], hi, 1e-7)
    t = test_proportions_2indep(r['k1'], r['n1'], r['k2'], r['n2'], method='wald', value=0, return_results=True)  # referencia de z con varianza conjunta
    z = (r['p1'] - r['p2']) / math.sqrt(((r['k1'] + r['k2']) / (r['n1'] + r['n2'])) * (1 - (r['k1'] + r['k2']) / (r['n1'] + r['n2'])) * (1 / r['n1'] + 1 / r['n2'])); chk('z dos proporciones', r['z'], z); chk('p z', r['p'], 2 * stats.norm.sf(abs(z)))
from statsmodels.stats.multicomp import pairwise_tukeyhsd
for r in js['tukey']:
    g = df[[r['x'], r['y']]].dropna(); t = pairwise_tukeyhsd(g[r['y']].values, g[r['x']].values, alpha=0.05)
    res = {(a, b): (p, lo, hi) for a, b, p, lo, hi in zip(t.groupsunique[[int(i) for i in t._multicomp.pairindices[0]]], t.groupsunique[[int(i) for i in t._multicomp.pairindices[1]]], t.pvalues, t.confint[:, 0], t.confint[:, 1])}
    for q in r['pairs']:
        p_, lo, hi = res[(q['a'], q['b'])]
        # statsmodels da la diferencia segundo-primero: se invierte el signo del IC
        chk('Tukey p', q['pTukey'], p_, 1e-5); chk('Tukey ci lo', q['ciTukey'][0], -hi, 1e-5); chk('Tukey ci hi', q['ciTukey'][1], -lo, 1e-5)
def diseno(g, v):
    """Media ponderada y error típico de linealización de Taylor (último conglomerado, estratos con ≥ 2 conglomerados);
    las filas con valor perdido siguen definiendo conglomerados (como survey::svymean(na.rm = TRUE))."""
    w = g['anweight']; ok = g[v].notna() & (w > 0)
    m = np.average(g.loc[ok, v], weights=w[ok])
    z = (w * (g[v] - m)).where(ok, 0.0).groupby([g['stratum'], g['psu']]).sum()
    var = 0.0; n_psu = n_est = 0
    for _, zh in z.groupby(level=0):
        k = len(zh)
        if k > 1: var += k / (k - 1) * ((zh - zh.mean()) ** 2).sum(); n_psu += k; n_est += 1
    se = math.sqrt(var) / w[ok].sum(); gl = n_psu - n_est; t = stats.t.ppf(.975, gl)
    return m, se, gl, (m - t * se, m + t * se), int(ok.sum())
for r in js['design']:
    g = full if r['pais'] is None else full[full['cntry'] == r['pais']]
    m, se, gl, ci, n = diseno(g, r['y'])
    chk('diseño media ' + r['y'], r['mean'], m, 1e-10); chk('diseño EE', r['se'], se, 1e-9); assert r['df'] == gl and r['n'] == n, (r['y'], r['pais'])
    chk('diseño IC lo', r['ci'][0], ci[0], 1e-9); chk('diseño IC hi', r['ci'][1], ci[1], 1e-9)
print('Estimador de diseño contrastado en %d combinaciones variable × país.' % len(js['design']))
print('Contraste con SciPy/statsmodels superado: %d welch, %d ANOVA, %d chi², %d Pearson, %d binomial, %d Tukey, %d diferencia de proporciones.' % tuple(len(js[k]) for k in ('welch', 'anova', 'chi', 'pearson', 'binom', 'tukey', 'pdiff')))
