/* =========================================================
   Tablero Censo 2022 · Lógica de interfaz y gráficos
   Requiere: js/vendor/chart.umd.min.js y js/data.js
   ========================================================= */
(function () {
  "use strict";

  var D = window.CENSO;
  if (!D) {
    console.error("No se encontró window.CENSO. Revisá js/data.js.");
    return;
  }

  /* ---------- Utilidades ---------- */
  var fNum = new Intl.NumberFormat("es-AR");
  var fCompacto = new Intl.NumberFormat("es-AR", { notation: "compact", maximumFractionDigits: 1 });
  var fDec = function (valor, dec) {
    return new Intl.NumberFormat("es-AR", {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    }).format(valor);
  };
  var reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var COLOR = {
    tinta: "#3e2c32",
    tintaSuave: "#6f5b61",
    tintaTenue: "#7b666c",
    rosa: "#e88fa8",
    rosaFuerte: "#d9738f",
    rosaOscuro: "#c25a7a",
    rosaTenue: "rgba(232, 143, 168, 0.45)",
    crema: "#d6b596",
    cremaSuave: "rgba(214, 181, 150, 0.18)",
    mauve: "#8c7a86",
    borde: "rgba(150, 105, 120, 0.12)",
    bordeFuerte: "rgba(150, 105, 120, 0.28)"
  };

  var FUENTE_TEXTO = '"Manrope", system-ui, -apple-system, "Segoe UI", sans-serif';
  var FUENTE_TITULO = '"Fraunces", Georgia, serif';

  /* ---------- Estilos globales de Chart.js ---------- */
  Chart.defaults.font.family = FUENTE_TEXTO;
  Chart.defaults.font.size = 12;
  Chart.defaults.color = COLOR.tintaSuave;
  Chart.defaults.borderColor = COLOR.borde;
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.animation.duration = reducirMovimiento ? 0 : 700;
  Chart.defaults.animation.easing = "easeOutQuart";

  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.pointStyle = "circle";
  Chart.defaults.plugins.legend.labels.boxWidth = 8;
  Chart.defaults.plugins.legend.labels.boxHeight = 8;
  Chart.defaults.plugins.legend.labels.padding = 16;
  Chart.defaults.plugins.legend.labels.font = { size: 11.5, family: FUENTE_TEXTO, weight: "600" };

  var tooltip = Chart.defaults.plugins.tooltip;
  tooltip.backgroundColor = "rgba(255, 253, 249, 0.98)";
  tooltip.titleColor = COLOR.tinta;
  tooltip.bodyColor = COLOR.tintaSuave;
  tooltip.borderColor = "rgba(199, 118, 142, 0.35)";
  tooltip.borderWidth = 1;
  tooltip.padding = 13;
  tooltip.cornerRadius = 12;
  tooltip.caretSize = 6;
  tooltip.displayColors = true;
  tooltip.boxPadding = 4;
  tooltip.usePointStyle = true;
  tooltip.titleFont = { family: FUENTE_TITULO, size: 14, weight: "600" };
  tooltip.bodyFont = { family: FUENTE_TEXTO, size: 12.5 };
  tooltip.bodySpacing = 5;

  /* ---------- 1. Tarjetas de resumen ---------- */
  var AR = D.totales.argentina;
  var CAT = D.totales.catamarca;

  function población2010() {
    var censo = D.censos.filter(function (c) { return c.anio === 2010; })[0];
    return censo ? censo.poblacion : 40117096;
  }

  var crecimientoPais = (AR.poblacion / población2010() - 1) * 100;
  var crecimientoCat = 16.8;
  var provCat = D.provincias.filter(function (p) { return p.nombre === "Catamarca"; })[0];
  if (provCat) crecimientoCat = provCat.crecimiento;

  var TARJETAS = [
    {
      etiqueta: "Población del país",
      valor: AR.poblacion,
      decimales: 0,
      unidad: "habitantes",
      nota: "24 jurisdicciones relevadas en el operativo.",
      chip: "+" + fDec(crecimientoPais, 1) + " % desde 2010"
    },
    {
      etiqueta: "Población de Catamarca",
      valor: CAT.poblacion,
      decimales: 0,
      unidad: "habitantes",
      nota: "El 1,1 % de la población del país.",
      chip: "+" + fDec(crecimientoCat, 1) + " % desde 2010",
      destacada: true
    },
    {
      etiqueta: "Hogares en Catamarca",
      valor: CAT.hogares,
      decimales: 0,
      unidad: "hogares",
      nota: fNum.format(CAT.viviendas) + " viviendas particulares ocupadas.",
      chip: CAT.hogares / CAT.poblacion > 0 ? fDec(CAT.poblacion / CAT.hogares, 2) + " personas por hogar" : ""
    },
    {
      etiqueta: "Hogares con internet",
      valor: CAT.internet,
      decimales: 1,
      unidad: "%",
      nota: "En el país, el 76,5 % de los hogares tiene internet.",
      chip: fDec(AR.internet - CAT.internet, 1) + " puntos menos que el país"
    },
    {
      etiqueta: "Edad mediana",
      valor: CAT.edadMediana,
      decimales: 0,
      unidad: "años",
      nota: "En el país la edad mediana es de 32 años.",
      chip: "Población más joven que la media"
    },
    {
      etiqueta: "Densidad de población",
      valor: CAT.densidad,
      decimales: 1,
      unidad: "hab/km²",
      nota: "El país promedia 12,5 habitantes por km².",
      chip: CAT.superficie ? fNum.format(CAT.superficie) + " km² de superficie" : ""
    }
  ];

  function crearTarjetas() {
    var contenedor = document.getElementById("tarjetas-resumen");
    if (!contenedor) return;
    var html = TARJETAS.map(function (t) {
      return (
        '<article class="tarjeta' + (t.destacada ? " tarjeta--destacada" : "") + '">' +
          '<p class="tarjeta__etiqueta">' + t.etiqueta + "</p>" +
          '<p class="tarjeta__valor">' +
            '<span data-contador="' + t.valor + '" data-decimales="' + t.decimales + '">0</span>' +
            '<span class="tarjeta__unidad">' + t.unidad + "</span>" +
          "</p>" +
          '<p class="tarjeta__nota">' + t.nota + "</p>" +
          (t.chip ? '<span class="tarjeta__chip">' + t.chip + "</span>" : "") +
        "</article>"
      );
    }).join("");
    contenedor.innerHTML = html;
  }

  function animarContador(el) {
    var objetivo = Number(el.getAttribute("data-contador"));
    var dec = Number(el.getAttribute("data-decimales") || 0);
    if (!isFinite(objetivo)) return;

    if (reducirMovimiento) {
      el.textContent = fDec(objetivo, dec);
      return;
    }

    var duracion = 1500;
    var inicio = null;
    var paso = function (marca) {
      if (inicio === null) inicio = marca;
      var avance = Math.min(1, (marca - inicio) / duracion);
      var suavizado = 1 - Math.pow(1 - avance, 3);
      el.textContent = fDec(objetivo * suavizado, dec);
      if (avance < 1) {
        window.requestAnimationFrame(paso);
      } else {
        el.textContent = fDec(objetivo, dec);
      }
    };
    window.requestAnimationFrame(paso);
  }

  function activarContadores() {
    var nodos = document.querySelectorAll("[data-contador]");
    if (!("IntersectionObserver" in window) || reducirMovimiento) {
      Array.prototype.forEach.call(nodos, animarContador);
      return;
    }
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        animarContador(entrada.target);
        observador.unobserve(entrada.target);
      });
    }, { threshold: 0.2, rootMargin: "0px 0px 140px 0px" });
    Array.prototype.forEach.call(nodos, function (nodo) { observador.observe(nodo); });

    /* Red de seguridad: si algún contador quedó en cero, se completa igual. */
    window.setTimeout(function () {
      Array.prototype.forEach.call(nodos, function (nodo) {
        if (nodo.textContent === "0") animarContador(nodo);
      });
    }, 6000);
  }

  /* ---------- 2. Filtros de estado ---------- */
  var estado = {
    anioProvincias: 2022,
    ordenProvincias: "desc",
    sexo: "total",
    provinciaRadar: "Catamarca",
    serie: "ambas",
    ordenServicios: "internet",
    busquedaServicios: "",
    ordenDepartamentos: "poblacion"
  };

  function escapar(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- 3. Gráfico 01 · Provincias ---------- */
  var graficoProvincias = null;

  var ORDENADORES = {
    desc: function (a, b) { return b.valor - a.valor; },
    asc: function (a, b) { return a.valor - b.valor; },
    alfabetico: function (a, b) { return a.nombre.localeCompare(b.nombre, "es"); }
  };

  /* Nombres abreviados solo para pantallas angostas. */
  var NOMBRES_CORTOS = {
    "Ciudad Autónoma de Buenos Aires": "CABA",
    "Santiago del Estero": "Sgo. del Estero",
    "Tierra del Fuego": "T. del Fuego",
    "Tierra del Fuego, Antártida e Islas del Atlántico Sur": "T. del Fuego"
  };

  function acortarProvincia(nombre) {
    return NOMBRES_CORTOS[nombre] || nombre;
  }

  var ETIQUETAS_CORTAS_RADAR = ["Agua", "Cloaca", "Gas", "Internet", "Comp."];

  function dibujarProvincias() {
    var lienzo = document.getElementById("grafico-provincias");
    if (!lienzo) return;

    var datos = D.provincias.map(function (p) {
      return {
        nombre: p.nombre,
        valor: estado.anioProvincias === 2022 ? p.p2022 : p.p2010,
        crecimiento: p.crecimiento
      };
    }).sort(ORDENADORES[estado.ordenProvincias]);

    if (graficoProvincias) graficoProvincias.destroy();

    graficoProvincias = new Chart(lienzo, {
      type: "bar",
      data: {
        labels: datos.map(function (d) { return d.nombre; }),
        datasets: [{
          label: "Población " + estado.anioProvincias,
          data: datos.map(function (d) { return d.valor; }),
          backgroundColor: datos.map(function (d) {
            return d.nombre === "Catamarca" ? COLOR.rosaFuerte : COLOR.rosaTenue;
          }),
          hoverBackgroundColor: datos.map(function (d) {
            return d.nombre === "Catamarca" ? COLOR.rosaOscuro : COLOR.rosa;
          }),
          borderRadius: 6,
          borderSkipped: false,
          barThickness: 16,
          categoryPercentage: 0.92,
          barPercentage: 0.92
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        layout: { padding: { right: 10 } },
        onClick: function (evento, elementos) {
          if (!elementos.length) return;
          seleccionarProvincia(datos[elementos[0].index].nombre);
        },
        onHover: function (evento, elementos) {
          evento.native.target.style.cursor = elementos.length ? "pointer" : "default";
        },
        scales: {
          x: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: COLOR.borde, drawTicks: false },
            ticks: {
              callback: function (valor) { return fCompacto.format(valor); },
              maxTicksLimit: 6,
              padding: 6
            }
          },
          y: {
            border: { display: false },
            grid: { display: false },
            ticks: {
              color: "#5d4a50",
              font: { size: 11.5, weight: "600" },
              callback: function (valor, indice) {
                var nombre = datos[indice] ? datos[indice].nombre : valor;
                return window.innerWidth < 640 ? acortarProvincia(nombre) : nombre;
              }
            }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (contexto) {
                return fNum.format(contexto.parsed.x) + " habitantes";
              },
              afterLabel: function (contexto) {
                var d = datos[contexto.dataIndex];
                return "Crecimiento 2010-2022: " + fDec(d.crecimiento, 1) + " %";
              }
            }
          }
        }
      }
    });
  }

  /* ---------- 4. Gráfico 02 · Pirámide de edades ---------- */
  var graficoEdades = null;

  function dibujarEdades() {
    var lienzo = document.getElementById("grafico-edades");
    if (!lienzo) return;

    var grupos = D.edades.map(function (e) { return e.grupo; });
    var maximo = 0;
    D.edades.forEach(function (e) {
      maximo = Math.max(maximo, e.mujeres, e.varones);
    });
    var tope = Math.ceil(maximo * 1.06);

    var conjuntos = [];
    if (estado.sexo === "total") {
      conjuntos = [
        {
          label: "Mujeres",
          data: D.edades.map(function (e) { return -e.mujeres; }),
          backgroundColor: COLOR.rosa,
          hoverBackgroundColor: COLOR.rosaFuerte,
          borderRadius: 4,
          borderSkipped: false,
          barThickness: 11
        },
        {
          label: "Varones",
          data: D.edades.map(function (e) { return e.varones; }),
          backgroundColor: "rgba(214, 181, 150, 0.95)",
          hoverBackgroundColor: "#c9a17f",
          borderRadius: 4,
          borderSkipped: false,
          barThickness: 11
        }
      ];
    } else {
      var esMujer = estado.sexo === "mujeres";
      conjuntos = [{
        label: esMujer ? "Mujeres" : "Varones",
        data: D.edades.map(function (e) { return esMujer ? e.mujeres : e.varones; }),
        backgroundColor: esMujer ? COLOR.rosa : "rgba(214, 181, 150, 0.95)",
        hoverBackgroundColor: esMujer ? COLOR.rosaFuerte : "#c9a17f",
        borderRadius: 4,
        borderSkipped: false,
        barThickness: 12
      }];
    }

    if (graficoEdades) graficoEdades.destroy();

    graficoEdades = new Chart(lienzo, {
      type: "bar",
      data: { labels: grupos, datasets: conjuntos },
      options: {
        indexAxis: "y",
        responsive: true,
        scales: {
          x: {
            stacked: true,
            min: estado.sexo === "total" ? -tope : 0,
            max: tope,
            border: { display: false },
            grid: { color: COLOR.borde, drawTicks: false },
            ticks: {
              callback: function (valor) { return fCompacto.format(Math.abs(valor)); },
              maxTicksLimit: 5,
              padding: 6
            }
          },
          y: {
            stacked: true,
            border: { display: false },
            grid: { display: false },
            ticks: {
              color: "#5d4a50",
              font: { size: 11, weight: "600" },
              autoSkip: false
            }
          }
        },
        plugins: {
          legend: {
            display: estado.sexo === "total",
            position: "top",
            align: "end"
          },
          tooltip: {
            callbacks: {
              label: function (contexto) {
                return contexto.dataset.label + ": " + fNum.format(Math.abs(contexto.parsed.x)) + " personas";
              }
            }
          }
        }
      }
    });
  }

  /* ---------- 5. Gráfico 03 · Radar de servicios ---------- */
  var graficoRadar = null;
  var EJES_RADAR = [
    { clave: "agua", etiqueta: "Agua de red", indicePais: 0 },
    { clave: "cloaca", etiqueta: "Cloaca", indicePais: 1 },
    { clave: "gasRed", etiqueta: "Gas de red", indicePais: 2 },
    { clave: "internet", etiqueta: "Internet", indicePais: 3 },
    { clave: "computadora", etiqueta: "Computadora", indicePais: 4 }
  ];

  function provinciaSeleccionada() {
    return D.servicios.filter(function (s) {
      return s.provincia === estado.provinciaRadar;
    })[0] || D.servicios.filter(function (s) {
      return s.provincia === "Catamarca";
    })[0];
  }

  function dibujarRadar() {
    var lienzo = document.getElementById("grafico-radar");
    if (!lienzo) return;

    var provincia = provinciaSeleccionada();
    var pais = D.comparacion;

    if (graficoRadar) graficoRadar.destroy();

    graficoRadar = new Chart(lienzo, {
      type: "radar",
      data: {
        labels: EJES_RADAR.map(function (eje, i) {
          return window.innerWidth < 600 ? ETIQUETAS_CORTAS_RADAR[i] : eje.etiqueta;
        }),
        datasets: [
          {
            label: "Argentina",
            data: EJES_RADAR.map(function (eje) {
              return pais[eje.indicePais] ? pais[eje.indicePais].argentina : null;
            }),
            borderColor: COLOR.crema,
            backgroundColor: COLOR.cremaSuave,
            pointBackgroundColor: COLOR.crema,
            pointBorderColor: "#fffdf9",
            pointBorderWidth: 1.5,
            borderWidth: 2,
            pointRadius: 4
          },
          {
            label: provincia.provincia,
            data: EJES_RADAR.map(function (eje) { return provincia[eje.clave]; }),
            borderColor: COLOR.rosaFuerte,
            backgroundColor: "rgba(232, 143, 168, 0.24)",
            pointBackgroundColor: COLOR.rosaFuerte,
            pointBorderColor: "#fffdf9",
            pointBorderWidth: 1.5,
            borderWidth: 2,
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        scales: {
          r: {
            min: 0,
            max: 100,
            beginAtZero: true,
            angleLines: { color: COLOR.bordeFuerte },
            grid: { color: COLOR.borde },
            pointLabels: {
              color: "#5d4a50",
              font: { size: 11.5, weight: "600", family: FUENTE_TEXTO }
            },
            ticks: {
              stepSize: 25,
              backdropColor: "transparent",
              color: COLOR.tintaTenue,
              font: { size: 9.5 },
              showLabelBackdrop: false
            }
          }
        },
        plugins: {
          legend: { position: "bottom", align: "center" },
          tooltip: {
            callbacks: {
              label: function (contexto) {
                return contexto.dataset.label + ": " + fDec(contexto.parsed.r, 1) + " % de hogares";
              }
            }
          }
        }
      }
    });
  }

  function seleccionarProvincia(nombre) {
    estado.provinciaRadar = nombre;
    var selector = document.getElementById("provincia-radar");
    if (selector) selector.value = nombre;
    dibujarRadar();

    var panel = document.getElementById("panel-radar");
    if (panel && !reducirMovimiento) {
      panel.classList.remove("panel--pulso");
      /* fuerza el reinicio de la animación */
      void panel.offsetWidth;
      panel.classList.add("panel--pulso");
    }
  }

  /* ---------- 6. Gráfico 04 · Serie histórica ---------- */
  var graficoCensos = null;

  function dibujarCensos() {
    var lienzo = document.getElementById("grafico-censos");
    if (!lienzo) return;

    var etiquetas = D.censos.map(function (c) { return String(c.anio); });

    function serieMayores(clave) {
      return D.censos.map(function (c) {
        var encontrado = D.mayores65.filter(function (m) { return m.anio === c.anio; })[0];
        return encontrado ? encontrado[clave] : null;
      });
    }

    var conjuntos = [];

    if (estado.serie === "ambas" || estado.serie === "poblacion") {
      conjuntos.push({
        label: "Población total",
        data: D.censos.map(function (c) { return c.poblacion; }),
        borderColor: COLOR.rosaFuerte,
        backgroundColor: function (contexto) {
          var grafico = contexto.chart;
          var area = grafico.chartArea;
          if (!area) return "rgba(232, 143, 168, 0.15)";
          var degradado = grafico.ctx.createLinearGradient(0, area.top, 0, area.bottom);
          degradado.addColorStop(0, "rgba(232, 143, 168, 0.34)");
          degradado.addColorStop(1, "rgba(232, 143, 168, 0.02)");
          return degradado;
        },
        fill: true,
        tension: 0.34,
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: "#fffdf9",
        pointBorderColor: COLOR.rosaFuerte,
        pointBorderWidth: 2,
        yAxisID: "y"
      });
    }

    if (estado.serie === "ambas" || estado.serie === "mayores") {
      conjuntos.push({
        label: "65+ Argentina",
        data: serieMayores("argentina"),
        borderColor: "#c9a17f",
        backgroundColor: "transparent",
        borderDash: [7, 5],
        borderWidth: 2,
        tension: 0.3,
        pointRadius: 4.5,
        pointStyle: "rectRot",
        pointBackgroundColor: "#c9a17f",
        pointBorderColor: "#fffdf9",
        pointBorderWidth: 1.5,
        yAxisID: "y1"
      });
      conjuntos.push({
        label: "65+ Catamarca",
        data: serieMayores("catamarca"),
        borderColor: COLOR.mauve,
        backgroundColor: "transparent",
        borderDash: [4, 4],
        borderWidth: 2,
        tension: 0.3,
        pointRadius: 4,
        pointStyle: "rectRounded",
        pointBackgroundColor: COLOR.mauve,
        pointBorderColor: "#fffdf9",
        pointBorderWidth: 1.5,
        yAxisID: "y1"
      });
    }

    if (graficoCensos) graficoCensos.destroy();

    var escalaPorcentajeVisible = estado.serie !== "poblacion";

    graficoCensos = new Chart(lienzo, {
      type: "line",
      data: { labels: etiquetas, datasets: conjuntos },
      options: {
        responsive: true,
        interaction: { mode: "index", intersect: false },
        scales: {
          x: {
            border: { display: false },
            grid: { display: false },
            ticks: {
              color: "#5d4a50",
              font: { size: 11, weight: "600" },
              maxRotation: 0,
              autoSkip: false
            }
          },
          y: {
            display: estado.serie !== "mayores",
            beginAtZero: true,
            border: { display: false },
            grid: { color: COLOR.borde, drawTicks: false },
            ticks: {
              callback: function (valor) { return fCompacto.format(valor); },
              maxTicksLimit: 6,
              padding: 6
            },
            title: {
              display: estado.serie === "ambas",
              text: "Habitantes",
              color: COLOR.tintaTenue,
              font: { size: 10.5, weight: "600" }
            }
          },
          y1: {
            display: escalaPorcentajeVisible,
            position: "right",
            beginAtZero: true,
            suggestedMax: 14,
            border: { display: false },
            grid: { drawOnChartArea: false },
            ticks: {
              callback: function (valor) { return fDec(valor, 0) + " %"; },
              maxTicksLimit: 5,
              padding: 6
            },
            title: {
              display: escalaPorcentajeVisible,
              text: "Mayores de 65 (%)",
              color: COLOR.tintaTenue,
              font: { size: 10.5, weight: "600" }
            }
          }
        },
        plugins: {
          legend: {
            display: conjuntos.length > 1,
            position: "top",
            align: "end"
          },
          tooltip: {
            callbacks: {
              title: function (elementos) {
                return "Censo " + elementos[0].label;
              },
              label: function (contexto) {
                if (contexto.dataset.yAxisID === "y1") {
                  return contexto.dataset.label + ": " + fDec(contexto.parsed.y, 1) + " % de la población";
                }
                return contexto.dataset.label + ": " + fNum.format(contexto.parsed.y) + " habitantes";
              }
            }
          }
        }
      }
    });
  }

  /* ---------- 7. Tabla de servicios ---------- */
  var COLUMNAS = [
    { clave: "agua", etiqueta: "Agua de red" },
    { clave: "cloaca", etiqueta: "Cloaca" },
    { clave: "gasRed", etiqueta: "Gas de red" },
    { clave: "internet", etiqueta: "Internet" },
    { clave: "computadora", etiqueta: "Computadora" }
  ];

  function colorCelda(valor) {
    var intensidad = Math.max(0, Math.min(1, valor / 100));
    var alfa = (0.05 + intensidad * 0.5).toFixed(3);
    return "rgba(217, 115, 143, " + alfa + ")";
  }

  function normalizar(texto) {
    return String(texto)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function dibujarTablaServicios() {
    var cuerpo = document.getElementById("cuerpo-servicios");
    if (!cuerpo) return;

    var filas = D.servicios.slice();

    if (estado.busquedaServicios) {
      var buscado = normalizar(estado.busquedaServicios);
      filas = filas.filter(function (f) {
        return normalizar(f.provincia).indexOf(buscado) !== -1;
      });
    }

    if (estado.ordenServicios === "alfabetico") {
      filas.sort(function (a, b) { return a.provincia.localeCompare(b.provincia, "es"); });
    } else {
      filas.sort(function (a, b) {
        return b[estado.ordenServicios] - a[estado.ordenServicios];
      });
    }

    cuerpo.innerHTML = filas.map(function (fila) {
      var celdas = COLUMNAS.map(function (col) {
        var valor = fila[col.clave];
        return (
          '<td class="celda-calor" style="background-color:' + colorCelda(valor) + '">' +
            fDec(valor, 1) + " %" +
          "</td>"
        );
      }).join("");
      return (
        '<tr' + (fila.provincia === "Catamarca" ? ' class="es-catamarca"' : "") + ">" +
          "<td>" + escapar(fila.provincia) + "</td>" +
          celdas +
        "</tr>"
      );
    }).join("");

    var vacia = document.getElementById("tabla-vacia");
    if (vacia) vacia.hidden = filas.length > 0;
  }

  /* ---------- 8. Departamentos de Catamarca ---------- */
  function dibujarDepartamentos() {
    var lista = document.getElementById("lista-departamentos");
    if (!lista) return;

    var filas = D.departamentos.slice();
    var maximo = 0;
    filas.forEach(function (d) { maximo = Math.max(maximo, d.p2022); });

    if (estado.ordenDepartamentos === "alfabetico") {
      filas.sort(function (a, b) { return a.nombre.localeCompare(b.nombre, "es"); });
    } else if (estado.ordenDepartamentos === "crecimiento") {
      filas.sort(function (a, b) { return b.variacionPct - a.variacionPct; });
    } else {
      filas.sort(function (a, b) { return b.p2022 - a.p2022; });
    }

    lista.innerHTML = filas.map(function (d) {
      var ancho = maximo ? ((d.p2022 / maximo) * 100).toFixed(2) : 0;
      return (
        '<li class="departamento' + (d.nombre === "Capital" ? " departamento--capital" : "") + '">' +
          '<span class="departamento__nombre">' + escapar(d.nombre) + "</span>" +
          '<span class="departamento__pista">' +
            '<span class="departamento__barra" data-ancho="' + ancho + '%" style="width:0%"></span>' +
          "</span>" +
          '<span class="departamento__valor">' + fNum.format(d.p2022) + "</span>" +
          '<span class="departamento__var">+' + fDec(d.variacionPct, 1) + " %</span>" +
        "</li>"
      );
    }).join("");

    window.requestAnimationFrame(function () {
      Array.prototype.forEach.call(lista.querySelectorAll(".departamento__barra"), function (barra) {
        barra.style.width = barra.getAttribute("data-ancho");
      });
    });
  }

  /* ---------- 9. Controles ---------- */
  function conectarControles() {
    /* Año del gráfico de provincias */
    Array.prototype.forEach.call(document.querySelectorAll("[data-anio]"), function (boton) {
      boton.addEventListener("click", function () {
        estado.anioProvincias = Number(boton.getAttribute("data-anio"));
        Array.prototype.forEach.call(document.querySelectorAll("[data-anio]"), function (b) {
          var activo = b === boton;
          b.classList.toggle("is-activo", activo);
          b.setAttribute("aria-pressed", activo ? "true" : "false");
        });
        dibujarProvincias();
      });
    });

    var ordenProvincias = document.getElementById("orden-provincias");
    if (ordenProvincias) {
      ordenProvincias.addEventListener("change", function () {
        estado.ordenProvincias = ordenProvincias.value;
        dibujarProvincias();
      });
    }

    /* Sexo de la pirámide */
    Array.prototype.forEach.call(document.querySelectorAll("[data-sexo]"), function (boton) {
      boton.addEventListener("click", function () {
        estado.sexo = boton.getAttribute("data-sexo");
        Array.prototype.forEach.call(document.querySelectorAll("[data-sexo]"), function (b) {
          var activo = b === boton;
          b.classList.toggle("is-activo", activo);
          b.setAttribute("aria-pressed", activo ? "true" : "false");
        });
        dibujarEdades();
      });
    });

    /* Provincia del radar */
    var selectorProvincia = document.getElementById("provincia-radar");
    if (selectorProvincia) {
      D.provincias
        .slice()
        .sort(function (a, b) { return a.nombre.localeCompare(b.nombre, "es"); })
        .forEach(function (p) {
          var opcion = document.createElement("option");
          opcion.value = p.nombre;
          opcion.textContent = p.nombre;
          selectorProvincia.appendChild(opcion);
        });
      selectorProvincia.value = estado.provinciaRadar;
      selectorProvincia.addEventListener("change", function () {
        seleccionarProvincia(selectorProvincia.value);
      });
    }

    /* Series del gráfico histórico */
    Array.prototype.forEach.call(document.querySelectorAll("[data-serie]"), function (boton) {
      boton.addEventListener("click", function () {
        estado.serie = boton.getAttribute("data-serie");
        Array.prototype.forEach.call(document.querySelectorAll("[data-serie]"), function (b) {
          var activo = b === boton;
          b.classList.toggle("is-activo", activo);
          b.setAttribute("aria-pressed", activo ? "true" : "false");
        });
        dibujarCensos();
      });
    });

    /* Búsqueda y orden de la tabla */
    var buscar = document.getElementById("buscar-provincia");
    if (buscar) {
      buscar.addEventListener("input", function () {
        estado.busquedaServicios = buscar.value;
        dibujarTablaServicios();
      });
    }

    var ordenServicios = document.getElementById("orden-servicios");
    if (ordenServicios) {
      ordenServicios.addEventListener("change", function () {
        estado.ordenServicios = ordenServicios.value;
        dibujarTablaServicios();
      });
    }

    /* Orden de departamentos */
    var ordenDepartamentos = document.getElementById("orden-departamentos");
    if (ordenDepartamentos) {
      ordenDepartamentos.addEventListener("change", function () {
        estado.ordenDepartamentos = ordenDepartamentos.value;
        dibujarDepartamentos();
      });
    }
  }

  /* ---------- 10. Inicio ---------- */
  function vigilarAncho() {
    var anchoAnterior = window.innerWidth;

    function reajustar() {
      var ancho = window.innerWidth;
      var cruzoCorte =
        (anchoAnterior < 640 && ancho >= 640) ||
        (anchoAnterior >= 640 && ancho < 640) ||
        (anchoAnterior < 600 && ancho >= 600) ||
        (anchoAnterior >= 600 && ancho < 600);
      anchoAnterior = ancho;
      if (!cruzoCorte) return;
      dibujarProvincias();
      dibujarRadar();
    }

    var temporizador = null;
    window.addEventListener("resize", function () {
      if (temporizador) window.clearTimeout(temporizador);
      temporizador = window.setTimeout(reajustar, 180);
    });
  }

  function iniciar() {
    crearTarjetas();
    activarContadores();
    conectarControles();
    dibujarProvincias();
    dibujarEdades();
    dibujarRadar();
    dibujarCensos();
    dibujarTablaServicios();
    dibujarDepartamentos();
    vigilarAncho();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
