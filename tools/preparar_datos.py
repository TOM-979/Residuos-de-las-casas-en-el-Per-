"""Convierte los CSV limpios del Colab en public/datos.json (formato compacto por columnas)."""
import json, sys
import pandas as pd

ruta_gen, ruta_comp, salida = sys.argv[1:4]
g = pd.read_csv(ruta_gen, sep=';', encoding='utf-8-sig', dtype={'UBIGEO': str})
c = pd.read_csv(ruta_comp, sep=';', encoding='utf-8-sig', dtype={'UBIGEO': str})

MINUS = {'DE', 'DEL', 'LA', 'LAS', 'LOS', 'EL', 'Y', 'EN', 'AL'}
ACENTOS = {
    'ANCASH': 'Áncash', 'APURIMAC': 'Apurímac', 'HUANUCO': 'Huánuco', 'JUNIN': 'Junín',
    'SAN MARTIN': 'San Martín', 'SAN MARTIN DE PORRES': 'San Martín de Porres',
    'VILLA MARIA DEL TRIUNFO': 'Villa María del Triunfo', 'JESUS MARIA': 'Jesús María',
    'RIMAC': 'Rímac', 'LURIN': 'Lurín', 'PACHACAMAC': 'Pachacámac', 'ANCON': 'Ancón',
    'JOSE LEONARDO ORTIZ': 'José Leonardo Ortiz', 'JOSE LUIS BUSTAMANTE Y RIVERO': 'José Luis Bustamante y Rivero',
    'SANTIAGO DE SURCO': 'Santiago de Surco', 'SAN JUAN BAUTISTA': 'San Juan Bautista',
    'HUANCAYO': 'Huancayo', 'HUAMANGA': 'Huamanga', 'ANDRES AVELINO CACERES DORREGARAY': 'Andrés Avelino Cáceres Dorregaray',
    'CAYMA': 'Cayma', 'YANAHUARA': 'Yanahuara', 'SACHACA': 'Sachaca', 'CHACHAPOYAS': 'Chachapoyas',
}

def bonito(txt):
    t = str(txt).strip()
    if t in ACENTOS:
        return ACENTOS[t]
    palabras = t.split()
    out = []
    for i, p in enumerate(palabras):
        out.append(p.lower() if (p in MINUS and i > 0) else p.capitalize())
    return ' '.join(out)

# Un registro por distrito (datos limpios: nombres ya unificados por código)
base = g.sort_values('PERIODO').drop_duplicates('UBIGEO', keep='last').sort_values('UBIGEO').reset_index(drop=True)
indice = {u: i for i, u in enumerate(base['UBIGEO'])}
dist = [[r.UBIGEO, bonito(r.DISTRITO), bonito(r.PROVINCIA), bonito(r.DEPARTAMENTO), r.REG_NAT.title()] for r in base.itertuples()]

# Región por año puede variar si el dato original cambió: se usa la del último año.
gen = {
    'i': [indice[u] for u in g['UBIGEO']],
    'a': g['PERIODO'].astype(int).tolist(),
    't': g['QRESIDUOS_DOM'].round(2).tolist(),
    'p': g['POB_URBANA'].astype(int).tolist(),
    'g': g['GPC_DOM'].round(2).tolist(),
}

tipos = [x for x in c.columns if x.startswith('QRESIDUOS_') and x != 'QRESIDUOS_DOM']
organico = ['QRESIDUOS_ALIMENTOS', 'QRESIDUOS_MALEZA', 'QRESIDUOS_OTROS_ORGANICOS']
plastico = ['QRESIDUOS_TEREFLATO_POLIETILENO', 'QRESIDUOS_POLIETILENO_ALTA_DENSIDAD',
            'QRESIDUOS_POLIETILENO_BAJA_DENSIDAD', 'QRESIDUOS_POLIPROPILENO', 'QRESIDUOS_POLIESTIRENO',
            'QRESIDUOS_POLICLORURO_VINILO', 'QRESIDUOS_BOLSAS_PLASTICAS', 'QRESIDUOS_TECNOPOR']
carton = ['QRESIDUOS_CARTON_BLANCO', 'QRESIDUOS_CARTON_MARRON', 'QRESIDUOS_CARTON_MIXTO']
vidrio = ['QRESIDUOS_VIDRIO_TRANSPARENTE', 'QRESIDUOS_VIDRIO_OTROS_COLORES', 'QRESIDUOS_VIDRIOS_OTROS']

org = c[organico].sum(axis=1); pla = c[plastico].sum(axis=1)
car = c[carton].sum(axis=1); vid = c[vidrio].sum(axis=1)
otr = (c[tipos].sum(axis=1) - org - pla - car - vid).clip(lower=0)
comp = {
    'i': [indice[u] for u in c['UBIGEO']],
    'a': c['PERIODO'].astype(int).tolist(),
    'org': org.round(1).tolist(), 'pla': pla.round(1).tolist(), 'car': car.round(1).tolist(),
    'vid': vid.round(1).tolist(), 'otr': otr.round(1).tolist(),
}
faltan = [u for u in c['UBIGEO'].unique() if u not in indice]
print('distritos de composición sin generación:', len(faltan))

with open(salida, 'w', encoding='utf-8') as f:
    json.dump({'dist': dist, 'gen': gen, 'comp': comp}, f, ensure_ascii=False, separators=(',', ':'))

# Controles
print('filas', len(g), len(c), 'distritos', len(dist))
print('total toneladas', round(g['QRESIDUOS_DOM'].sum(), 2))
t24 = c[c.PERIODO == 2024]
print('2024 materiales %:', {k: round(v[c.PERIODO == 2024].sum() / (org + pla + car + vid + otr)[c.PERIODO == 2024].sum() * 100, 1) for k, v in dict(org=org, pla=pla, car=car, vid=vid, otr=otr).items()})
print('gpc min/max', g.GPC_DOM.min(), g.GPC_DOM.max(), 'pob urb min', g.POB_URBANA.min())
print('regiones', sorted(base.REG_NAT.unique()))
