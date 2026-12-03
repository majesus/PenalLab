# Metodología y diccionario

**Fecha de recuperación:** 2 de diciembre de 2026. Los datos se conservan en su forma original cuando la descarga tuvo éxito; las tres tablas transcritas se conservan en CSV y están identificadas en fuentes.json.

## Unidades de observación

- `eu_panel.csv`: jurisdicción informante × año de referencia penitenciario (2008–2024). Las tablas se unen por códigos oficiales, no por nombres.
- `crim_pris_ctz.csv`: jurisdicción × año × ciudadanía (nacional, extranjera, total). Unidad NR.
- `crim_pris_age.csv`: jurisdicción × año × edad × sexo. Unidad NR, totales y categorías publicadas.
- `crim_pris_tri.csv`: jurisdicción × año × situación procesal. Unidad NR.
- `crim_pris_off.csv`: jurisdicción × año × categoría ICCS × sexo. Incluye solo los cuatro delitos seleccionados por Eurostat. No es el total de delitos.
- `crim_pris_cap.csv`: jurisdicción × año × indicador. Unidad NR.
- `es_serie.csv`: un año, corte 31 diciembre. Tablas 4-1-2 y 4-1-11.
- `es_nacionalidad.csv`: nacionalidad publicada × año (2024 o 2025), incluye la categoría residual Otra. Se excluye el subtotal UE y el total general.
- `es_residentes.csv`: nacionalidad × año con corte demográfico disponible, excluye Otra; en el snapshot solamente 2024 con residentes a 1/1/2025. Los denominadores individuales suprimidos quedan en blanco.
- `es_procesal.csv`, `es_grado.csv`, `es_edad_penados.csv`, `es_edad_preventivos.csv`, `es_delitos.csv`: administración competente × categoría al 31/12/2025. España (total) contiene las otras administraciones. En las tablas 4-1-4, 4-1-5 y 4-1-8, Cataluña incluye penados con preventivas.
- `es_ccaa.csv`: comunidad autónoma × sexo en 2025 (columnas), localización penitenciaria, no domicilio.
- `fr_detenidos.csv`: año de corte a 1 enero, tabla 19, detenidos físicamente. El año 2015 es una reconstrucción retrospectiva. Extranjeros incluye apátridas y nacionalidad mal definida.
- `fr_ecroues.csv`: grupo × año de corte a 1 enero, tabla 20 de personas bajo écrou (incluye no detenidos físicamente). Se excluyen subtotales geográficos que duplicarían categorías. Se omiten los ceros de Europa en 2006 dado el problema de cobertura, no se imputan.

## Fórmulas

- Porcentaje extranjero = 100 × extranjeros / total reclusos.
- Porcentaje mujeres = 100 × mujeres / total pertinente.
- Ocupación = 100 × personas efectivamente recluidas / capacidad oficial (ambas de crim_pris_cap).
- Porcentaje extranjero, dos variantes (eu_panel): `pct_extranjeros` = 100 × extranjeros / total; `pct_extranjeros_conocidos` = 100 × extranjeros / (nacionales + extranjeros). Difieren cuando el total incluye ciudadanía no clasificada (`pct_ciudadania_desconocida` = 100 × (total − nacionales − extranjeros) / total; 43 país-año superan el 1 %, hasta el 34,5 % en Bosnia y Herzegovina 2023). En 9 país-año el cálculo es negativo (nacionales + extranjeros > total): es una incoherencia interna de la fuente y se conserva sin corregir. Úsese la variante de ciudadanía conocida como análisis de sensibilidad.
- Porcentaje de preventivos (eu_panel) = 100 × preventivos / (preventivos + con sentencia), ambos de crim_pris_tri. Coincide con el porcentaje oficial de Eurostat (unidad PC) salvo en ES 2021–2023, donde la propia publicación difiere. El total de crim_pris_ctz no se usa como denominador porque no siempre coincide con la suma de la tabla de situación procesal.
- Cociente descriptivo extranjero = 100.000 × stock extranjero / población residente extranjera y apátrida (FOR_STLS).
- En comparaciones específicas españolas, se empareja código de ciudadanía de cada grupo y se usa el total residente con esa ciudadanía.
- Población residente: migr_pop1ctz; sexo total, edad total, unidad número, fecha 1 enero siguiente al año del stock. No se hace imputación si no hay coincidencia. El universo del numerador no se limita a residentes y las fechas oficiales de referencia pueden variar.
- R² es r² para regresión simple con intercepto cuando hay varianza positiva.
- χ² = suma de (observada−esperada)²/esperada; V = sqrt(χ²/[N × min(filas−1,columnas−1)]). V corregida por sesgo (Bergsma, 2013): φ̃² = max(0, χ²/N − (f−1)(c−1)/(N−1)), f̃ = f − (f−1)²/(N−1), c̃ = c − (c−1)²/(N−1), Ṽ = sqrt(φ̃² / min(f̃−1, c̃−1)). Se excluyen filas o columnas de marginal cero. **No se ofrece p-valor** en ningún módulo: los datos son poblaciones administrativas completas (sin modelo de muestreo) y, en infracciones del INE, además no independientes.

## Inferencia en el conjunto de encuesta (ESS)

Solo `ess11_es` (microdatos). Welch: t = (m₁ − m₂)/√(s₁²/n₁ + s₂²/n₂), gl de Satterthwaite; g de Hedges = d·(1 − 3/(4(n₁+n₂) − 9)) con d sobre la desviación conjunta, e IC de d de Hedges y Olkin (1985). ANOVA: F = (SCB/(k−1))/(SCW/(N−k)); η² = SCB/SCT; ω² = máx(0, (SCB − (k−1)·MCW)/(SCT + MCW)); F de Welch según `oneway.test`; pares con Bonferroni y varianza conjunta según `pairwise.t.test`. Pearson: t = r√((n−2)/(1−r²)); IC por transformación de Fisher (z = atanh r, EE = 1/√(n−3)). χ² y V como arriba. Supuestos y límites en [ess11.md](ess11.md).

## Uso analítico responsable

Las observaciones son celdas, no encuestados. No deben sumarse stocks en distintos años, totales con sus componentes ni universos diferentes. Las tablas de delito y nacionalidad publicadas por separado no permiten inferir el cruce individual. Los cocientes de stock y residentes no miden la probabilidad individual de delinquir o ser encarcelado; diferencias de edad, composición demográfica, duración de las penas, aplicación legal y no residencia hacen que no sean comparaciones causales. La aplicación no produce predicciones individuales.

Eurostat puede reportar marcas de calidad, rupturas o ausencias. Los JSON originales conservan la metadata y marcas. El panel derivado no imputa valores ni sustituye las definiciones oficiales. Para publicación científica, revisar la metadata de cada tabla y el método de recogida de cada jurisdicción. Las tablas armonizadas son comparables en principio, no idénticas en todas sus definiciones.

Guía oficial Eurostat: https://ec.europa.eu/eurostat/documents/3859598/18846431/KS-GQ-24-010-EN-N.pdf/
