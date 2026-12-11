# Censo 2022 · Tablero de Argentina y Catamarca

Sitio estático con gráficos interactivos sobre el Censo Nacional de Población, Hogares y Viviendas 2022 (INDEC).
Incluye tarjetas de resumen, filtros, cuatro gráficos y dos tableros de detalle, con una estética en rosa pastel y crema.

No tiene build, ni dependencias de Node, ni backend: se publica tal cual en Vercel y anda también abriendo `index.html` en el navegador.

---

## Qué vas a encontrar

| Sección | Contenido |
|---|---|
| Resumen | Seis tarjetas con población, hogares, internet, edad mediana y densidad, con contadores animados |
| Tablero 01 | Población por provincia en barras horizontales, con filtro 2010/2022 y orden configurable |
| Tablero 02 | Pirámide de población por grupo de edad, con filtro Total / Mujeres / Varones |
| Tablero 03 | Radar de servicios del hogar: provincia elegida contra el promedio del país |
| Tablero 04 | Serie histórica de los censos (1869-2022) con eje doble de mayores de 65 años |
| Mapa de calor | Tabla de servicios por provincia, con búsqueda, orden y escala de color |
| Catamarca | Los 16 departamentos, con barras de población y variación 2010-2022 |

Los gráficos se generan en el navegador con **Chart.js 4.4.1**, incluido localmente en `js/vendor/` (no depende de un CDN).

## Estructura

```
.
├── index.html                  Página única con todas las secciones
├── css/
│   └── estilos.css             Sistema de diseño (variables, componentes, responsive)
├── js/
│   ├── app.js                  Tarjetas, filtros y los cuatro gráficos
│   ├── data.js                 Datos generados desde la planilla (no editar a mano)
│   └── vendor/
│       └── chart.umd.min.js    Chart.js 4.4.1
├── assets/
│   └── favicon.svg
├── datos/
│   └── datos_censo_2022.xlsx   Planilla original con las 14 hojas
├── scripts/
│   ├── generar_datos.py        Convierte la planilla en js/data.js
│   └── requirements.txt
├── vercel.json
└── README.md
```

## Ver el sitio en tu computadora

Necesitás un servidor estático simple (abrir el archivo con doble clic también funciona, pero algunos navegadores bloquean scripts locales).

```bash
python -m http.server 8000
```

Después entrá a <http://localhost:8000>.

## Publicarlo en Vercel

1. Creá un repositorio en GitHub y subí el contenido de esta carpeta (la raíz del repo debe ser esta carpeta).
2. Entrá a [vercel.com](https://vercel.com) → **Add New… → Project** → importá el repositorio.
3. En la configuración del proyecto:
   - **Framework Preset:** `Other`
   - **Build Command:** vacío
   - **Output Directory:** `./` (o dejar el valor por defecto)
4. **Deploy**. Vercel detecta `index.html` y sirve el sitio como estático.

También podés desplegar desde la terminal:

```bash
npm i -g vercel
vercel --prod
```

## Actualizar los datos

`js/data.js` se genera automáticamente desde `datos/datos_censo_2022.xlsx`. Si cambiás la planilla (mismas hojas y mismos encabezados):

```bash
pip install -r scripts/requirements.txt
python scripts/generar_datos.py
```

El script valida que la suma de las provincias coincida con el total del país y que la suma de los departamentos coincida con el total de Catamarca. Si algo no cierra, corta con un error.

## Criterios de los datos

- Todos los valores salen de la planilla original; no se estimó ni completó ningún dato.
- Los porcentajes de servicios se calculan sobre el total de hogares de cada jurisdicción.
- La cobertura de salud y el sexo registrado al nacer se miden sobre personas.
- La Ciudad Autónoma de Buenos Aires se cuenta como jurisdicción propia (24 en total).
- Fuente: INDEC, Censo Nacional de Población, Hogares y Viviendas 2022. Resultados definitivos.
  <https://censo.gob.ar/index.php/datos_definitivos/>

## Detalles técnicos

- HTML semántico, CSS con variables y `prefers-reduced-motion`, sin frameworks de UI.
- Gráficos responsivos; la tabla permite desplazamiento horizontal con la primera columna fija.
- Navegación por teclado y textos alternativos en cada `canvas`.
- JavaScript en ES5 (funciones y `var`), sin transpilado, para que funcione en cualquier navegador moderno.
- Tipografías: Fraunces y Manrope desde Google Fonts, con alternativas del sistema si no hay conexión.

## Licencia

Código libre para uso educativo y de portafolio. Los datos pertenecen al INDEC y son de dominio público.
