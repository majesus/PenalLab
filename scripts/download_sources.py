#!/usr/bin/env python3
"""Descarga fuentes reutilizables; conserva originales salvo actualización explícita."""
from pathlib import Path
import argparse, urllib.request, json, zipfile, tempfile, shutil

ROOT=Path(__file__).resolve().parents[1]
RAW=ROOT/'data/raw'
API='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
sources={k+'.json':API+k+'?lang=EN' for k in ['crim_pris_ctz','crim_pris_age','crim_pris_tri','crim_pris_off','crim_pris_cap']}
sources['migr_pop1ctz.json']=API+'migr_pop1ctz?lang=EN&age=TOTAL&sex=T&citizen=TOTAL&citizen=FOR_STLS&citizen=NAT&sinceTimePeriod=2008'
sources['migr_pop1ctz_es.json']=API+'migr_pop1ctz?lang=EN&age=TOTAL&sex=T&geo=ES&sinceTimePeriod=2024'
sources['espana_2025.xlsx']='https://www.interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/anuarios-y-estadisticas/anuarios-estadisticos-anteriores/anuario-estadistico-de-2025/Tablas_apartado_4_1.xlsx'
p=argparse.ArgumentParser()
p.add_argument('--refresh-eurostat',action='store_true',help='Actualizar los JSON oficiales conservando una copia de respaldo')
a=p.parse_args()
RAW.mkdir(parents=True,exist_ok=True)
for filename,url in sources.items():
    path=RAW/filename
    if path.exists() and not (a.refresh_eurostat and filename.endswith('.json')):
        print('Conservado:',filename)
        continue
    with tempfile.TemporaryDirectory() as td:
        temp=Path(td)/filename
        try:
            with urllib.request.urlopen(url,timeout=60) as response,temp.open('wb') as f:shutil.copyfileobj(response,f)
            if filename.endswith('.json'):
                data=json.loads(temp.read_text(encoding='utf-8'))
                if data.get('class')!='dataset' or not data.get('value'):raise ValueError('JSON-stat inválido o sin observaciones')
            elif not zipfile.is_zipfile(temp):raise ValueError('XLSX inválido')
            if path.exists():
                backup=path.with_suffix(path.suffix+'.bak')
                if backup.exists():raise FileExistsError('Existe respaldo previo: '+str(backup))
                shutil.copy2(path,backup)
            shutil.copy2(temp,path)
            print('Descargado:',filename)
        except Exception as e:
            print('ERROR:',filename,e)
            raise SystemExit(1)
print('Para reconstruir: python scripts/build_data.py')
