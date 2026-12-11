# Historial · Tablero Censo 2022

---

## Entrada 1 — Sitio web completo con gráficos y tableros

### Qué pedimos

> "necesito que me armes una pagina web completa, lista para subir a github y publicar en vercel, con graficos interactivos y tableros(dashboards) a partir de los datos de la planilla. que el estilo visual sea limpio,moderno y original con colores rosa pastel y colores en crema, inclui tarjetas de resumen arriba, filtros interactivos(si aplica) y 3 o 4 graficos distintos. entregame todo el codigo bien organizado"

Contexto previo de la misma conversación: la planilla `datos_censo_2022.xlsx` (14 hojas) se había extraído desde el archivo de Descargas, se habían generado los CSV y el ZIP correspondientes, y se había consolidado todo en un único libro de Excel.

### Qué hicimos

**1. Datos**
- Se copió la planilla consolidada a `datos/datos_censo_2022.xlsx` (14 hojas, 25.783 bytes).
- Se escribió `scripts/generar_datos.py`, que lee la planilla y genera `js/data.js` con el objeto global `window.CENSO`. El script incluye controles de consistencia: si la suma de las 24 provincias no coincide con el total del país, o la suma de los 16 departamentos no coincide con el total de Catamarca, se detiene con error.
- Resultado de la generación: 24 provincias, 16 departamentos, 21 grupos de edad; población de Argentina 45.892.285 (idéntica a la suma de las provincias).

**2. Sitio (estático, sin build)**
- `index.html`: página única con hero, tarjetas de resumen, tablero de 4 gráficos, mapa de calor de servicios, foco en Catamarca, sección de datos y pie.
- `css/estilos.css`: sistema de diseño propio en rosa pastel y crema (variables de color, tipografías Fraunces + Manrope, componentes, responsive y soporte de movimiento reducido).
- `js/app.js`: tarjetas con contadores animados, los cuatro gráficos y todos los filtros.
- `js/vendor/chart.umd.min.js`: Chart.js 4.4.1 incluido localmente (no depende de CDN).
- `assets/favicon.svg`, `vercel.json`, `.gitignore`, `README.md` y `scripts/requirements.txt`.

**3. Contenido interactivo**
- Tarjetas de resumen: población del país, población de Catamarca, hogares, internet, edad mediana y densidad, con contadores animados.
- Gráfico 01: barras horizontales de población por provincia, con filtro 2010/2022, tres criterios de orden y clic en una barra para comparar esa provincia en el radar.
- Gráfico 02: pirámide de población por grupo de edad, con filtro Total / Mujeres / Varones.
- Gráfico 03: radar de cinco servicios del hogar, provincia elegida contra el promedio del país.
- Gráfico 04: serie histórica 1869-2022 con eje doble (población y porcentaje de mayores de 65) y selector de series.
- Tablero de servicios: tabla de 24 jurisdicciones × 5 servicios con búsqueda, orden y escala de color.
- Catamarca: los 16 departamentos con barras proporcionales y variación 2010-2022.

**4. Verificación**
- Se levantó un servidor local y se probó el sitio en Chrome headless vía DevTools Protocol, en 1440 px y 390 px.
- Se detectó y corrigió un error real de JavaScript: reemplazar `Chart.defaults.animation` completo rompía el dibujo (`TypeError: this._fn is not a function`); ahora se modifican solo `duration` y `easing`.
- Pruebas funcionales: filtro 2010 (40.117.096) y 2022 (45.892.285), orden alfabético, clic en Catamarca, radar con Jujuy (internet 66,7 %), cambio de datasets en la pirámide, toggles de series, búsqueda con y sin resultados, orden de departamentos, contadores (429.562).
- Sin errores de consola, excepciones ni fallas de red; sin desborde horizontal en escritorio ni en celular.
- Se ajustó el contraste de textos y botones para cumplir WCAG AA (por ejemplo `--tinta-tenue` a `#7b666c`, enlaces a `#a34e69` y botón primario a `#b04a67 → #a8485f`).
- Se agregaron abreviaturas de provincias y de ejes del radar en pantallas angostas, con re-render al cruzar el corte de 640 px.
- Al final se eliminó la carpeta temporal de pruebas `_pruebas/` y se detuvo el servidor local.

**5. Cómo publicarlo**
- Subir el contenido de `tablero_censo_2022/` como raíz de un repositorio de GitHub e importarlo en Vercel con Framework Preset "Other", sin build command (está detallado en `README.md`).

### Prompt / instrucción utilizada

El pedido textual del usuario figura completo en "Qué pedimos". No hubo instrucciones adicionales de estilo más allá de: limpio, moderno, original, rosa pastel y crema, tarjetas de resumen arriba, filtros interactivos y 3 o 4 gráficos distintos, con todo el código bien organizado.

---

## Entrada 2 — Copia del sitio en otra carpeta

### Qué pedimos

> "volveme a crear los archivos pero en otra carpeta que se llame censo 2022"

### Qué hicimos

- Se creó la carpeta `C:\ia generativa\censo 2022\`.
- Se copiaron allí todos los archivos del sitio desde `C:\ia generativa\tablero_censo_2022\`: `index.html`, `css/estilos.css`, `js/app.js`, `js/data.js`, `js/vendor/chart.umd.min.js`, `assets/favicon.svg`, `datos/datos_censo_2022.xlsx`, `scripts/generar_datos.py`, `scripts/requirements.txt`, `README.md`, `vercel.json`, `.gitignore` e `historial.md`.
- No se copió la carpeta accidental `css - copia` (duplicado de `estilos.css` que existía en la carpeta de origen).
- No se modificó ni se eliminó la carpeta original `tablero_censo_2022\`.

### Prompt / instrucción utilizada

El pedido textual del usuario figura completo en "Qué pedimos".
