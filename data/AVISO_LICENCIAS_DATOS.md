# Aviso de licencias de los datos

La licencia MIT del código **no** se aplica a esta carpeta.

## European Social Survey, ronda 11 (30 países, edición 4.2)

Afecta a `ess_europa/*` y a `processed/ess11_europa.js` (copia en formato columnar, generada desde el CSV).

- **Licencia:** Creative Commons Atribución-NoComercial-CompartirIgual 4.0 (CC BY-NC-SA 4.0) para los datos y CC BY-SA 4.0 para la documentación, según el aviso legal del ESS: «European Social Survey data and documentation are available without restrictions, for not-for-profit purposes». Uso no comercial, con atribución y compartiendo bajo la misma licencia.
- **Datos adaptados:** «Adapted from ESS11 integrated file, edition 4.2»: selección de 41 variables, recodificación de los valores perdidos según el codebook y agrupaciones declaradas en `ess_europa/diccionario_ess11_europa.csv`. El ESS ERIC, el equipo científico central y los productores no son responsables de los usos ni de las interpretaciones.
- **Cita de los datos:** European Social Survey European Research Infrastructure (ESS ERIC). (2026). ESS11 integrated file, edition 4.2 [Data set]. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11e04_2
- **Cita de la documentación:** European Social Survey European Research Infrastructure (ESS ERIC). (2024). ESS11 Data Documentation. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11-2023
- **Alojamiento:** el ESS ERIC recomienda no alojar los datos en sitios externos; los datos pueden descargarse gratis del ESS Data Portal (https://ess-search.nsd.no/). PenalLab no está vinculado al ESS ERIC ni cuenta con su aval.
- **Procedencia y tratamiento:** `docs/ess11_europa.md`.

## European Social Survey, ronda 11 (España; subconjunto docente anterior)

Sustituido en la aplicación por el conjunto de 30 países. Se conservan por trazabilidad `raw/ess/ess11_es.csv` y `raw/ess/ess11_es_diccionario.*`; ya no figura en `processed/catalog.*`.

- **Licencia:** Creative Commons Atribución-NoComercial-CompartirIgual 4.0 (CC BY-NC-SA 4.0), https://creativecommons.org/licenses/by-nc-sa/4.0/. Uso no comercial, con atribución y compartiendo bajo la misma licencia. Términos contrastados el 3 de diciembre de 2026 con el aviso legal del ESS (https://europeansocialsurvey.org/contact/disclaimer): los datos son CC BY-NC-SA 4.0 y la documentación CC BY-SA 4.0.
- **Datos adaptados:** «Adapted from ESS Round 11, version 3.0». Subconjunto docente recodificado, sin pesos ni variables de diseño; el ESS ERIC y Sikt no son responsables del análisis ni de su interpretación.
- **Cita:** European Social Survey European Research Infrastructure (ESS ERIC) (2025). ESS round 11 - 2023. Social inequalities in health, Gender in contemporary Europe. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11-2023.
- **Cita de los datos:** European Social Survey European Research Infrastructure (ESS ERIC) (2025). ESS11 - integrated file, edition 4.1 [Data set]. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11e04_1.
- **Disponibilidad y vínculo:** los datos pueden descargarse gratis del ESS Data Portal (https://ess-search.nsd.no/). PenalLab no está vinculado al ESS ERIC ni cuenta con su aval. El ESS ERIC recomienda no alojar los datos externamente; el subconjunto corresponde a la edición 3.0 de los datos integrados (producida el 2 de junio de 2025), no a la 4.1 vigente.
- **Procedencia:** `docs/ess11_procedencia_licencia.md`.

## Resto de datos

Los demás conjuntos son transcripciones o derivados de estadísticas oficiales (Eurostat, Ministerio del Interior, INE, Fiscalía General del Estado, Ministère de la Justice, Ministry of Justice, Comunidad de Madrid). Cada uno conserva las condiciones de reutilización de su organismo; fuentes y huellas en `docs/inventario_fuentes.csv`. Cítese siempre la fuente original.
