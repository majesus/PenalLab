# Datos del European Social Survey (ronda 11, España): procedencia y licencia

> **Nota (4 de diciembre de 2026).** Este documento describe el subconjunto docente de España, sustituido en la aplicación por el integrado 4.2 de 30 países; procedencia, edición y licencia del nuevo conjunto en [ess11_europa.md](ess11_europa.md) y en `data/AVISO_LICENCIAS_DATOS.md`.

## Qué hay aquí

| Archivo | Contenido |
|---|---|
| `data/raw/ess/ess11_es.csv` | 1.844 personas de España, ESS ronda 11 (2023); subconjunto docente recodificado, 37 variables y un identificador de fila |
| `data/raw/ess/ess11_es_diccionario.csv` / `.json` | Diccionario de variables (etiquetas, niveles, rangos, nombre de la variable ESS de origen, n válidos y perdidos) |

## Procedencia

Copia byte a byte de los archivos homónimos del repositorio `majesus/mediaESS` (carpeta `data/`), confirmación `1a2699034b6caeafc8c39cfd03dd6a35d51f9686`, tomada el 2 de diciembre de 2026. Las huellas SHA-256 están en `docs/inventario_fuentes.csv`. **No se descargó del portal del ESS ni se ha comparado con el archivo oficial.** Según el propio `mediaESS`, el subconjunto procede de datos incrustados en una presentación docente, la correspondencia con los nombres de variable originales «se infiere de los códigos estándar del ESS» y la recodificación exacta «no se ha contrastado con el archivo original». La edición del archivo integrado del ESS no está confirmada.

Este subconjunto **no incluye** los pesos de análisis (`dweight`, `pspwght`, `anweight`) ni las variables de diseño (estrato, conglomerado). Por tanto no sirve para estimaciones poblacionales.

## Licencia y atribución

Según la documentación de `mediaESS`, los datos del ESS se distribuyen bajo **Creative Commons Atribución-NoComercial-CompartirIgual 4.0 (CC BY-NC-SA 4.0)**: uso no comercial, atribución y obligación de compartir las obras derivadas bajo la misma licencia. No he podido contrastar esa licencia con los términos vigentes del portal del ESS; verifíquese en <https://www.europeansocialsurvey.org/data> antes de redistribuir.

Los archivos de `data/raw/ess/`, `data/processed/ess11_es.csv` y las filas del conjunto `ess11_es` incrustadas en `data/processed/catalog.json` y `catalog.js` son datos modificados («Adapted from ESS Round 11») y quedan sujetos a esa licencia. El resto del repositorio no tiene licencia declarada por el momento; mientras el autor no elija una, **la licencia de estos datos no puede extenderse al código ni al resto de los datos**, y viceversa.

El ESS ERIC recomienda no alojar los conjuntos de datos en sitios externos y enlazar al portal de datos. Mantener o retirar esta copia es una decisión pendiente del autor.

## Condiciones verificadas en la página de aviso legal del ESS (3 de diciembre de 2026)

El autor facilitó el texto de https://europeansocialsurvey.org/contact/disclaimer (no accesible desde el entorno de auditoría). Contenido relevante:

- Los **datos** del ESS están bajo CC BY-NC-SA 4.0 y la **documentación** bajo CC BY-SA 4.0. «Uso comercial» se define por la naturaleza de la actividad, no por el sector de quien la realiza.
- Condiciones: citar correctamente al ESS ERIC, **dejar claro que los datos se descargan gratis del ESS Data Portal** (https://ess-search.nsd.no/, https://europeansocialsurvey.org/data) y no dar la impresión de vínculo o aval del ESS ERIC. El material transformado debe cumplir las mismas condiciones.
- El ESS ERIC **recomienda no alojar los datos en sitios externos**; si se alojan, debe indicarse la **versión** y, si se modifican, citar «Adapted from ESS Round X, version number X».
- Edición vigente del archivo integrado de la ronda 11: 4.1. El subconjunto de `mediaESS` coincide con la **edición 3.0** del archivo integrado (producida el 2 de junio de 2025), tal como se distribuye en ESS11 Multilevel Data, edición 1.2 (véase `docs/ess11_cotejo_archivo_oficial.md`). La fórmula queda: «Adapted from ESS Round 11, version 3.0».
- El diccionario de variables puede incorporar etiquetas de la documentación del ESS (CC BY-SA 4.0): conviene tratarlo como obra derivada con esa licencia.

## Cita

European Social Survey European Research Infrastructure (ESS ERIC) (2025). *ESS round 11 - 2023. Social inequalities in health, Gender in contemporary Europe*. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11-2023.

Cita de los datos (según la página del ESS): European Social Survey European Research Infrastructure (ESS ERIC) (2025). *ESS11 - integrated file, edition 4.1* [Data set]. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11e04_1.

Datos adaptados: «Adapted from ESS Round 11, version 3.0». El ESS ERIC y Sikt no son responsables del análisis ni de la interpretación que se haga aquí.
