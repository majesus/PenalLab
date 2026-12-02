# PenalLab 1.0 (documentación histórica)
> Nota (dic. 2026): esta página describe la edición 1.0. Desde la auditoría de diciembre de 2026 ya no se muestra p teórico para χ²; véase `README.md` y `docs/AUDITORIA_2026-12.md`.
Consola local de análisis exploratorio de población penitenciaria. Versión 1.0, 2 de diciembre de 2026.

## Inicio rápido

1. Descomprime el ZIP completo (no abras el HTML desde dentro del ZIP).
2. Abre `index.html` con Chrome, Edge, Firefox o Safari reciente.
3. Selecciona un conjunto y un análisis, filtra país, año y categorías, elige la variable.
4. Exporta CSV con todos los registros seleccionados, SVG del gráfico o copia el código R.

No se necesita instalar servidor, R, Python ni ninguna biblioteca para utilizar la consola. Se puede publicar como web estática en GitHub Pages; sube **todo el contenido** de la carpeta PenalLab, manteniendo las rutas relativas.

## Contenido

- **17 conjuntos analíticos**: 15.649 filas agregadas, no individuos. Datos originales de Eurostat en JSON y el Anuario español 2025 en XLSX; transcripciones de tablas oficiales de España 2024 y Francia. Las cifras no son sintéticas.
- **Europa**: ciudadanía (41 jurisdicciones a lo largo del periodo), edad y sexo, situación procesal, delitos ICCS disponibles, capacidad y panel país-año, 2008–2024. Población residente al 1 de enero del año siguiente.
- **España**: evolución 1990–2025; nacionalidad y sexo 2024–2025; comparación con residentes 2024 (21 de las 33 nacionalidades tienen denominador individual publicado en la consulta); 2025: situación procesal, grados, edad, delito principal y CCAA. El XLSX original contiene además el resto de tablas publicadas en el apartado 4.1.
- **Francia**: detenidos, ciudadanía 2015–2026; personas bajo écrou por zonas y nacionalidades seleccionadas en 2006, 2016, 2026. Estos dos universos no son iguales.

## Análisis

| Módulo | Cálculo |
|---|---|
| Descriptivo | n válido, media no ponderada, mediana, desviación típica muestral, cuartiles, mínimo y máximo |
| Evolución | gráfico temporal de hasta ocho grupos; pendiente y R² en una única serie, variación absoluta y relativa |
| Correlación / regresión | Pearson r, R², pendiente e intercepto de mínimos cuadrados simples con casos completos |
| Contingencia | χ² de Pearson sin corrección, V de Cramér, p teórico, frecuencias esperadas pequeñas, gráfico 100% por sexo |
| Fuentes y método | referencias, definiciones, cobertura y límites |

Ejemplos:

- Europa: selecciona 2024 y el porcentaje de extranjeros entre reclusos; compara jurisdicciones. Para estudiar una asociación transversal, elige el porcentaje de residentes extranjeros y apátridas como X.
- España: abre nacionalidad × sexo y selecciona 2025 para obtener la composición observada por nacionalidad. Para ver Marruecos y Colombia a lo largo de los dos cortes, selecciona ambas categorías, ambos años y evolución.
- España: en edad de penados, selecciona una sola administración, no la suma de las tres más España total.
- Francia: compara la evolución del porcentaje de ciudadanía extranjera entre detenidos. No mezcles la tabla de detenidos con la de écroués.

## Estructura

```
PenalLab/
  index.html                interfaz local y GitHub Pages
  assets/
    style.css               presentación y diseño responsive
    app.js                  filtros, gráficos, exportaciones e interfaz
    stats.js                funciones estadísticas sin dependencias
  data/
    raw/                    originales y transcripciones
    processed/              CSV, catálogo JSON y JS para navegador offline
  docs/
    metodologia.md          definiciones y procedencia
    fuentes.json            URL de las fuentes y tipo de material
  scripts/
    build_data.py           reconstruye todos los CSV y catálogos
    download_sources.py     recupera archivos de Eurostat y Anuario 2025
    requirements.txt        dependencia de preparación de datos (no de la app)
  tests/
    stats.test.js           pruebas del motor estadístico
    validate_data.py        controles de integridad
```

### Actualización y reproducibilidad

Solo para preparar datos: Python 3.10+ y `pip install -r scripts/requirements.txt`.

```bash
python scripts/download_sources.py
python scripts/build_data.py
python tests/validate_data.py
node tests/stats.test.js
```

Por defecto el script no reemplaza los originales existentes. Para descargar series Eurostat vigentes, explícitamente usa `python scripts/download_sources.py --refresh-eurostat` y reconstruye. Conserva una copia del ZIP si necesitas una versión histórica exacta. La estructura de las publicaciones puede cambiar; el script está validado contra el Anuario 2025, no contra futuras ediciones.

## Límites

El stock penitenciario no equivale a criminalidad, condenas anuales ni riesgo individual. La nacionalidad no es el lugar de nacimiento. No se pueden cruzar delito y nacionalidad con tablas que solo publican márgenes. Las tasas oficiales Eurostat y los cocientes propios de stocks respecto a población residente se mantienen separados; estos últimos pueden incluir no residentes en el numerador. No hay imputación. Las cifras de diferentes fuentes no tienen por qué coincidir.

El ZIP no contiene todos los anuarios, ni el XLSX completo francés: las tablas 19 y 20 de Francia y 4-1-14 de España 2024 están transcritas de las publicaciones oficiales, con los enlaces y cortes disponibles. Fiscalía, INE, Transparencia, Reino Unido y World Prison Brief se documentan como fuentes complementarias; no se atribuyen a ellas datos que no se han recuperado.
