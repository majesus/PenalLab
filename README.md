# PenalLab 2.0 — consola académica

Edición de datos del 2 de diciembre de 2026. **37 conjuntos y 39.153 filas**, incluidas las 17 tablas de la primera edición, más el conjunto de encuesta ESS de 30 países (50.116 personas). Salvo la ESS, las filas son celdas agregadas, no personas ni observaciones independientes; algunos conjuntos son distintas explotaciones de una misma fuente.

## Inicio rápido

1. Descomprime el ZIP completo.
2. Abre `index.html` con un navegador moderno.
3. Escoge conjunto, módulo, variables, periodo y filtros.
4. Exporta la selección como CSV, el gráfico SVG o copia el código R.

Al importar un CSV propio separado por `;` se aplica la convención es-ES (INE, Excel en español, `write.csv2`): punto de millares y coma decimal, de modo que `1.234` se lee como 1234. Con separador `,` o tabulador, el punto es decimal.

No se necesita instalar servidor, R, Python ni bibliotecas para usar la aplicación. Puedes publicar todo el contenido de la carpeta en GitHub Pages sin cambiar rutas.

| Bloque | Cobertura y unidad |
|---|---|
| Anuario del Interior | Stock español 1990–2025; nacionalidad concreta y sexo 2020–2025; situación procesal, delito, edad, grado, CCAA en 2025 |
| Censo / Eurostat | Comparaciones descriptivas de stock y residentes; Censo 2025/2026 de 20 principales nacionalidades |
| INE condenas | Personas condenadas 2021–2025; infracciones inscritas 2013–2025 por delito × agrupación de nacionalidad y por sexo |
| Fiscalía | Auditoría de discrepancias 2014–2025 respecto al Anuario |
| Madrid | Stock por centro y ciudadanía española/extranjera, sexo de población extranjera 2007–2025 |
| Inglaterra y Gales | Nacionalidad concreta × sexo a 30/09/2026; ciudadanía × situación procesal trimestral 2025–2026; edad, sexo y situación o delito por separado |
| Francia | Detenidos 2015–2026; écroués por agrupación de ciudadanía 2006, 2016, 2026; serie mensual 02/2024–11/2026 |
| European Social Survey | Ronda 11, edición 4.2: 50.116 personas de 30 países (microdatos con `anweight`, `psu` y `stratum`); estimaciones ponderadas con IC de diseño y único conjunto con p-valores (muestreo aleatorio simple) |
| Eurostat | Panel penitenciario y tablas de personas investigadas, procesadas y condenadas por ciudadanía, sexo y edad |

## Módulos estadísticos

- **Descriptivo**: media, mediana, cuartiles, desviación típica y rangos de las celdas seleccionadas.
- **Evolución**: pendientes y R² en una única serie, variaciones y comparación visual de hasta ocho grupos. En series mensuales, la pendiente es por mes.
- **Correlación / regresión**: Pearson, R², pendiente e intercepto con casos completos.
- **Composición por sexo** (antes «Sexo × categoría»): χ², V de Cramér, V corregida (Bergsma, 2013) y frecuencias esperadas pequeñas. No se ofrece p-valor: son poblaciones administrativas completas, sin modelo de muestreo.
- **Cruce categórico**: tablas conjuntas certificadas, transposición, recuentos, porcentajes por fila y columna, χ², V y V corregida. Exige un corte temporal y celdas disjuntas completas. No rellena ausentes como cero.

- **Inferencia (encuesta)**: solo para el conjunto ESS. prueba binomial exacta (IC de Clopper–Pearson), diferencia de proporciones (IC de Newcombe), t de Welch, ANOVA (con F de Welch y pares de Tukey–Kramer y Bonferroni en un modal), χ² y r de Pearson; solo se ofrecen variables que admiten cada contraste, con p, tamaño del efecto e intervalos. Supone muestreo aleatorio simple, sin pesos ni diseño; véase [docs/ess11.md](docs/ess11.md).

- **Fases judiciales**: recuentos de sospechosos y condenados por país, año y ciudadanía (Eurostat). No enlaza personas ni calcula probabilidades de condena; mantiene los datos parciales y distingue un cero publicado de una celda sin dato.

## Ejemplos académicos

1. **Delitos × nacionalidad (INE):** selecciona el conjunto de 13 categorías principales, 2025 y Cruce categórico. Transpone variables y compara composiciones por fila o columna. La unidad son infracciones, no condenados ni presos.
2. **Nacionalidad × situación procesal:** elige Inglaterra y Gales, corte 2026–09, Cruce categórico.
3. **Nacionalidad concreta × sexo:** elige España histórico ampliado, 2025, Composición por sexo. Selecciona solo nacionalidades de interés.
4. **Tendencia mensual:** elige Francia serie mensual, Evolución, detenidos.
5. **Auditoría de fuente:** en Fiscalía vs Anuario grafica diferencia total o diferencia extranjeros. No mezcles las dos fuentes como observaciones independientes.

## Estructura y reproducibilidad

```
PenalLab2/
  index.html
  assets/                 aplicación estática y motor estadístico
  data/raw/               fuentes originales y transcripciones
  data/raw/expanded/      fuentes añadidas en 2.0
  data/processed/         37 CSV, catálogo JSON y JS offline, más la ESS en formato columnar (ess11_europa.js)
  data/ess_europa/        ESS ronda 11 (30 países): CSV, diccionario y vacíos por país
  docs/                   método, procedencia, inventario y pendientes
  scripts/                preparación reproducible
  tests/                  verificaciones estadísticas y de integridad
```

La guía del asistente y del módulo 08 (fases judiciales) está documentada en [asistente_analisis.md](docs/asistente_analisis.md).

El informe de la auditoría metodológica de diciembre de 2026 está en [AUDITORIA_2026-12.md](docs/AUDITORIA_2026-12.md).

Las fichas de cada fuente (identificación, verificación, riesgos y procedimiento de actualización) están en [FICHAS_FUENTES.md](docs/FICHAS_FUENTES.md).

Para preparar un nuevo corte, sigue el [protocolo de actualización](docs/PROTOCOLO_ACTUALIZACION.md). Los casos reproducidos y las correcciones pendientes se recogen en la [auditoría metodológica comparada con mediaESS](docs/AUDITORIA_METODOLOGICA_2026-12-10.md).

Consulta primero [ampliacion_v2.md](docs/ampliacion_v2.md) y [inventario_fuentes.csv](docs/inventario_fuentes.csv). Se conserva la documentación de la edición 1 en `docs/README_v1.md`, `docs/metodologia.md` y `docs/fuentes.json`.

Para reconstruir la edición desde los originales incluidos:

```bash
pip install -r scripts/requirements.txt
python scripts/build_data.py
python tests/validate_data.py
node tests/stats.test.js
node tests/judicial.test.js
pip install numpy scipy pandas statsmodels   # solo para la verificación cruzada
python tests/ess_crosscheck.py
python tests/strat_crosscheck.py
python scripts/source_inventory.py
```

El script `download_sources.py` corresponde a la base Eurostat/Anuario de la versión 1. Para recuperar las fuentes descargables añadidas, consulta el inventario de la versión 2. Las tablas transcritas ya están incluidas. Las pruebas son específicas de esta edición y pueden requerir cambios ante revisiones de los proveedores.

## Límites imprescindibles

No es posible deducir una tabla conjunta de nacionalidad concreta × delito penitenciario a partir de marginales. Las tasas oficiales Eurostat y los cocientes propios stock/residentes se mantienen separados; estos últimos **no son riesgos individuales ni tasas de delincuencia**. No se imputan los datos ausentes. No sumar observaciones de distintos cortes ni categorías con sus subtipos. No se presentan conclusiones causales ni predicciones de personas.

Los datos del ESS (`data/ess_europa/`, `data/processed/ess11_europa.js` y, por razones históricas, `data/raw/ess/`) se distribuyen bajo CC BY-NC-SA 4.0; véanse `docs/ess11_europa.md`, `docs/ess11.md` y `docs/ess11_procedencia_licencia.md`.

Para artículos científicos, verifica la definición y la revisión vigente de cada fuente, especialmente INE y cambios de cobertura histórica.

## Licencias

El repositorio combina tres regímenes, uno por componente:

| Componente | Licencia |
|---|---|
| Código (`index.html`, `assets/`, `scripts/`, `tests/`) | MIT, véase [LICENSE](LICENSE) |
| Documentación y textos originales (`README.md`, `docs/`) | CC BY 4.0, véase [docs/LICENCIA_DOCUMENTACION.md](docs/LICENCIA_DOCUMENTACION.md) |
| Datos del European Social Survey, ronda 11 | CC BY-NC-SA 4.0 (uso no comercial, atribución y compartir igual), véase [data/AVISO_LICENCIAS_DATOS.md](data/AVISO_LICENCIAS_DATOS.md) y [docs/ess11_procedencia_licencia.md](docs/ess11_procedencia_licencia.md) |
| Resto de datos | Condiciones de reutilización de cada organismo; véase `docs/inventario_fuentes.csv` |

La licencia MIT del código no extiende sus permisos a los datos del ESS: quien reutilice el repositorio completo, o el catálogo `catalog.js` que los incrusta, debe respetar el uso no comercial. Términos del ESS contrastados con su aviso legal (3 de diciembre de 2026); los datos se descargan gratis del [ESS Data Portal](https://ess-search.nsd.no/) y este proyecto no está vinculado al ESS ERIC.

