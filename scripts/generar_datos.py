# -*- coding: utf-8 -*-
"""
Genera js/data.js a partir de la planilla del Censo 2022.

Uso:
    py scripts/generar_datos.py

Lee datos/datos_censo_2022.xlsx (las 14 hojas) y escribe js/data.js
con un objeto global `window.CENSO` que consume el tablero.
"""
import json
from pathlib import Path

from openpyxl import load_workbook

RAIZ = Path(__file__).resolve().parents[1]
XLSX = RAIZ / "datos" / "datos_censo_2022.xlsx"
SALIDA = RAIZ / "js" / "data.js"

wb = load_workbook(XLSX, data_only=True)


def filas(nombre):
    """Devuelve las filas con datos de una hoja, sin filas vacías."""
    ws = wb[nombre]
    salida = []
    for fila in ws.iter_rows(values_only=True):
        if all(v is None or str(v).strip() == "" for v in fila):
            continue
        salida.append(list(fila))
    return salida


def tabla(nombre, columnas):
    """Convierte una hoja en lista de dicts buscando la fila de encabezado."""
    datos = filas(nombre)
    cabecera = None
    inicio = None
    for i, fila in enumerate(datos[:15]):
        valores = [str(c).strip() if c is not None else "" for c in fila]
        if all(col in valores for col in columnas):
            cabecera = valores
            inicio = i + 1
            break
    if cabecera is None:
        raise SystemExit(f"No encuentro el encabezado {columnas} en la hoja '{nombre}'")
    idx = {col: cabecera.index(col) for col in columnas}
    salida = []
    for fila in datos[inicio:]:
        if all(v is None for v in fila):
            continue
        salida.append({col: fila[idx[col]] for col in columnas})
    return salida


# --- 1 Totales -------------------------------------------------------------
tot = {
    f["Indicador"]: {"argentina": f["Argentina"], "catamarca": f["Catamarca"]}
    for f in tabla("1 Totales", ["Indicador", "Argentina", "Catamarca"])
}

# --- 2 Provincias ----------------------------------------------------------
provincias = tabla(
    "2 Provincias",
    [
        "Provincia",
        "Población 2010",
        "Población 2022",
        "Crecimiento 2010-2022 (%)",
        "Mujeres 2022",
        "Varones 2022",
        "Superficie (km²)",
        "Densidad 2022 (hab/km²)",
    ],
)
provincias = [
    {
        "nombre": p["Provincia"],
        "p2010": p["Población 2010"],
        "p2022": p["Población 2022"],
        "crecimiento": p["Crecimiento 2010-2022 (%)"],
        "mujeres": p["Mujeres 2022"],
        "varones": p["Varones 2022"],
        "superficie": p["Superficie (km²)"],
        "densidad": p["Densidad 2022 (hab/km²)"],
    }
    for p in provincias
]

# --- 3 Cocina --------------------------------------------------------------
cocina = tabla(
    "3 Cocina",
    [
        "Provincia",
        "Electricidad",
        "Gas de red",
        "Gas en tubo o a granel",
        "Gas en garrafa",
        "Leña o carbón",
        "Otro",
        "Total de hogares",
    ],
)
cocina = [
    {
        "provincia": c["Provincia"],
        "electricidad": c["Electricidad"],
        "gasRed": c["Gas de red"],
        "gasTubo": c["Gas en tubo o a granel"],
        "garrafa": c["Gas en garrafa"],
        "lena": c["Leña o carbón"],
        "otro": c["Otro"],
        "hogares": c["Total de hogares"],
    }
    for c in cocina
]

# --- 4 Servicios -----------------------------------------------------------
servicios = tabla(
    "4 Servicios",
    [
        "Provincia",
        "Agua de red (%)",
        "Cloaca (%)",
        "Gas de red para cocinar (%)",
        "Internet en la vivienda (%)",
        "Computadora o tablet (%)",
    ],
)
servicios = [
    {
        "provincia": s["Provincia"],
        "agua": s["Agua de red (%)"],
        "cloaca": s["Cloaca (%)"],
        "gasRed": s["Gas de red para cocinar (%)"],
        "internet": s["Internet en la vivienda (%)"],
        "computadora": s["Computadora o tablet (%)"],
    }
    for s in servicios
]

# --- 5 Catamarca vs pais ---------------------------------------------------
comparacion = tabla("5 Catamarca vs pais", ["Indicador (% de hogares, salvo salud)", "Argentina", "Catamarca"])
comparacion = [
    {"indicador": c["Indicador (% de hogares, salvo salud)"], "argentina": c["Argentina"], "catamarca": c["Catamarca"]}
    for c in comparacion
]

# --- 6 Densidad e internet -------------------------------------------------
dispersion = tabla("6 Densidad e internet", ["Provincia", "Densidad (hab/km²)", "Hogares con internet (%)"])
dispersion = [
    {"provincia": d["Provincia"], "densidad": d["Densidad (hab/km²)"], "internet": d["Hogares con internet (%)"]}
    for d in dispersion
]

# --- 7 Censos 1869-2022 ----------------------------------------------------
censos = tabla("7 Censos 1869-2022", ["Año del censo", "Población total"])
censos = [{"anio": c["Año del censo"], "poblacion": c["Población total"]} for c in censos]

# --- 8 Mayores de 65 -------------------------------------------------------
mayores = tabla("8 Mayores de 65", ["Año del censo", "Argentina (%)", "Catamarca (%)"])
mayores = [
    {"anio": m["Año del censo"], "argentina": m["Argentina (%)"], "catamarca": m["Catamarca (%)"]} for m in mayores
]

# --- 9 Salud y sexo --------------------------------------------------------
salud = {
    f["Categoría"]: {"argentina": f["Argentina"], "catamarca": f["Catamarca"]}
    for f in tabla("9 Salud y sexo", ["Categoría", "Argentina", "Catamarca"])
}

# --- 10 Educacion ----------------------------------------------------------
educacion = tabla("10 Educacion", ["Etapa", "Personas"])
educacion = [{"etapa": e["Etapa"], "personas": e["Personas"]} for e in educacion]

# --- 11 Nivel educativo ----------------------------------------------------
niveles = tabla("11 Nivel educativo", ["Nivel", "Total", "Incompleto", "Completo"])
niveles = [
    {
        "nivel": n["Nivel"],
        "total": n["Total"],
        "incompleto": n["Incompleto"],
        "completo": n["Completo"],
    }
    for n in niveles
]

# --- 12 Edades -------------------------------------------------------------
edades = tabla("12 Edades", ["Edad", "Mujeres", "Varones"])
edades = [{"grupo": e["Edad"], "mujeres": e["Mujeres"], "varones": e["Varones"]} for e in edades]

# --- 13 Deptos Catamarca ---------------------------------------------------
deptos = tabla(
    "13 Deptos Catamarca",
    ["Departamento", "Población 2010", "Población 2022", "Variación absoluta", "Variación (%)"],
)
deptos = [
    {
        "nombre": d["Departamento"],
        "p2010": d["Población 2010"],
        "p2022": d["Población 2022"],
        "variacionAbs": d["Variación absoluta"],
        "variacionPct": d["Variación (%)"],
    }
    for d in deptos
]

# --- Controles de consistencia --------------------------------------------
assert len(provincias) == 24, len(provincias)
assert len(cocina) == 24 and len(servicios) == 24 and len(dispersion) == 24
assert len(censos) == 11 and len(mayores) == 6 and len(edades) == 21 and len(deptos) == 16
suma_provincias = sum(p["p2022"] for p in provincias)
assert suma_provincias == tot["Población total"]["argentina"], (suma_provincias, tot["Población total"]["argentina"])
assert sum(d["p2022"] for d in deptos) == tot["Población total"]["catamarca"]

datos = {
    "meta": {
        "titulo": "Censo 2022 · Argentina y Catamarca",
        "fuente": "INDEC. Censo Nacional de Población, Hogares y Viviendas 2022. Resultados definitivos.",
        "urlFuente": "https://censo.gob.ar/index.php/datos_definitivos/",
        "actualizado": "2022",
    },
    "totales": {
        "argentina": {
            "poblacion": tot["Población total"]["argentina"],
            "hogares": tot["Hogares"]["argentina"],
            "viviendas": tot["Viviendas particulares ocupadas"]["argentina"],
            "superficie": tot["Superficie (km²)"]["argentina"],
            "densidad": tot["Densidad (habitantes por km²)"]["argentina"],
            "edadMediana": tot["Edad mediana (años)"]["argentina"],
            "internet": tot["Hogares con internet en la vivienda (%)"]["argentina"],
            "computadora": tot["Hogares con computadora o tablet (%)"]["argentina"],
            "agua": tot["Hogares con agua de red (%)"]["argentina"],
            "cloaca": tot["Hogares con cloaca (%)"]["argentina"],
        },
        "catamarca": {
            "poblacion": tot["Población total"]["catamarca"],
            "hogares": tot["Hogares"]["catamarca"],
            "viviendas": tot["Viviendas particulares ocupadas"]["catamarca"],
            "superficie": tot["Superficie (km²)"]["catamarca"],
            "densidad": tot["Densidad (habitantes por km²)"]["catamarca"],
            "edadMediana": tot["Edad mediana (años)"]["catamarca"],
            "internet": tot["Hogares con internet en la vivienda (%)"]["catamarca"],
            "computadora": tot["Hogares con computadora o tablet (%)"]["catamarca"],
            "agua": tot["Hogares con agua de red (%)"]["catamarca"],
            "cloaca": tot["Hogares con cloaca (%)"]["catamarca"],
        },
    },
    "provincias": provincias,
    "cocina": cocina,
    "servicios": servicios,
    "comparacion": comparacion,
    "dispersion": dispersion,
    "censos": censos,
    "mayores65": mayores,
    "salud": salud,
    "educacion": educacion,
    "niveles": niveles,
    "edades": edades,
    "departamentos": deptos,
}

SALIDA.parent.mkdir(parents=True, exist_ok=True)
with open(SALIDA, "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Archivo generado por scripts/generar_datos.py. No editar a mano. */\n")
    f.write("window.CENSO = ")
    json.dump(datos, f, ensure_ascii=False, indent=2)
    f.write(";\n")

print("Generado:", SALIDA)
print("Provincias:", len(provincias), "| Deptos:", len(deptos), "| Edades:", len(edades))
print("Poblacion AR:", tot["Población total"]["argentina"], "| suma provincias:", suma_provincias)
