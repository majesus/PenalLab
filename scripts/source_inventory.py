"""Ledger reproducible de fuentes de la edición 2: URL, tipo y huella de cada original."""
from pathlib import Path
import csv, hashlib
ROOT=Path(__file__).resolve().parents[1]
R=ROOT/'data/raw'
E='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
INT='https://www.interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/'
AN=INT+'anuarios-y-estadisticas/anuarios-estadisticos-anteriores/'
FR='https://www.justice.gouv.fr/sites/default/files/'
INEAPI='https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/'
sources={}
def reg(f,u,kind='Original descargado',note=''):sources[f]=(u,kind,note)
for k in ['crim_pris_ctz','crim_pris_age','crim_pris_off','crim_pris_tri','crim_pris_cap','crim_just_ctz','crim_just_sex','crim_just_age']:reg(k+'.json',E+k+'?lang=EN')
reg('migr_pop1ctz.json',E+'migr_pop1ctz?lang=EN&age=TOTAL&sex=T&citizen=TOTAL&citizen=FOR_STLS&citizen=NAT&sinceTimePeriod=2008')
for f,y in [('migr_pop1ctz_es.json',2024),('migr_pop1ctz_es_extended.json',2012)]:reg(f,E+f'migr_pop1ctz?lang=EN&age=TOTAL&sex=T&geo=ES&sinceTimePeriod={y}')
reg('espana_2025.xlsx',AN+'anuario-estadistico-de-2025/Tablas_apartado_4_1.xlsx')
reg('espana_nacionalidad_2024.csv',INT+'anuarios-y-estadisticas/ultimo-anuario-estadistico/Anuario-Estadistico-2024_web.pdf#page=399','Transcripción','Tabla 4-1-14')
for f,page in [('francia_detenidos_tabla19.csv',29),('francia_ecroues_tabla20.csv',30)]:reg(f,FR+f'2026-03/series_statistiques_ppsmj.pdf#page={page}','Transcripción')
reg('expanded/es_2021.xlsx',AN+'anuario-estadistico-de-2021/04_Tablas_apartado_4_1.xlsx')
reg('expanded/es_nacionalidad_pdf_2020_2022_2023.csv',' | '.join([INT+'publicaciones-descargables/publicaciones-periodicas/anuario-estadistico-del-ministerio-del-interior/Anuario_estadistico_2020_126150729_VF.pdf#page=314',INT+'publicaciones-descargables/publicaciones-periodicas/anuario-estadistico-del-ministerio-del-interior/Anuario_estadistico_2022_126150729_vf.pdf#page=326',INT+'anuarios-y-estadisticas/ultimo-anuario-estadistico/Anuario_estadistico_2023_126150729_Prov.pdf#page=315']),'Transcripción','Tabla 4-1-14, páginas consecutivas cuando corresponde; totales validados')
reg('expanded/ine_49050.json',INEAPI+'49050',note='Delitos por grupo de nacionalidad, Anuario. No personas.')
reg('expanded/ine_25998.json',INEAPI+'25998',note='Delitos por sexo. No personas.')
reg('expanded/ine_censo_2026_nacionalidades.csv','https://www.ine.es/dyngs/Prensa/Censo22026.htm','Transcripción','20 nacionalidades principales; el censo agregado 2025/26 se obtiene de la misma nota')
reg('expanded/ine_condenados_nota2025.csv','https://www.ine.es/dyngs/Prensa/EPCAEPCM2025.htm','Transcripción','Personas adultas condenadas por sexo')
reg('expanded/fiscalia_memoria2026_extranjeros.csv','https://www.fiscal.es/memorias/memoria2026/FISCALIA_SITE/capitulo_III/cap_III_15_3.html','Transcripción','No corregir discrepancias de la fuente secundaria')
reg('expanded/madrid.csv','https://datos.comunidad.madrid/dataset/90622c45-3fde-4a62-91d4-f58ed5b464bb/resource/2ad04ef1-4921-4e6e-bcb4-5423efce0475/download/poblacion-reclusa-por-centros-penitenciarios-nacionalidad-y-sexo.csv')
reg('expanded/uk_population.ods','https://assets.publishing.service.gov.uk/media/6ae1403fee0b648ce360628c/prison-population-30-Sept-2026.ods',note='Inglaterra y Gales, no Reino Unido completo')
months={'01022026':'2026-03','01052026':'2026-05','01072026':'2026-07','01082026':'2026-08','01102026':'2026-11','01112026':'2026-11'}
for date,folder in months.items():reg('expanded/fr_month_'+date+'.xlsx',FR+folder+'/statistique_etablissements_personnes_ecrouees_'+date+'.xlsx')
ESSR='https://raw.githubusercontent.com/majesus/mediaESS/1a2699034b6caeafc8c39cfd03dd6a35d51f9686/data/'
for f in ['ess11_es.csv','ess11_es_diccionario.csv','ess11_es_diccionario.json']:reg('ess/'+f,ESSR+f,'Copia de subconjunto docente','ESS ronda 11, España (DOI 10.21338/ess11-2023), CC BY-NC-SA 4.0. Sin ponderar; recodificación no contrastada con el archivo oficial. Procede del repositorio majesus/mediaESS, no del portal del ESS.')
actual={str(f.relative_to(R)) for f in R.rglob('*') if f.is_file()}
assert actual==set(sources),(actual-set(sources),set(sources)-actual)
with (ROOT/'docs/inventario_fuentes.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['ruta','fecha_recuperacion','tipo','url','bytes','sha256','nota'])
    for path in sorted(sources):
        url,kind,note=sources[path];r=R/path
        w.writerow(['data/raw/'+path,'2026-12-02',kind,url,r.stat().st_size,hashlib.sha256(r.read_bytes()).hexdigest(),note])
print('Inventario:',len(sources),'archivos fuente')
