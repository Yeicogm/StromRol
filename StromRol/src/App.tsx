// El logo se usará como URL pública: /logo.webp
import { useState, useEffect, type ReactNode } from "react";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import Select, { type SelectChangeEvent } from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Tooltip from "@mui/material/Tooltip";
import Snackbar from "@mui/material/Snackbar";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import CasinoIcon from "@mui/icons-material/Casino";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import BoltIcon from "@mui/icons-material/Bolt";
import "./App.css";
import GeneradorSection from "./components/sections/GeneradorSection";
import ListaExitosSection from "./components/sections/ListaExitosSection";
import CompendioSection from "./components/sections/CompendioSection";
import StromSection from "./components/sections/StromSection";
import RazaInfo from "./components/RazaInfo";
import ClaseInfo from "./components/ClaseInfo";
import NacionalidadInfo from "./components/NacionalidadInfo";
import OrigenInfo from "./components/OrigenInfo";
import ResultadoHabilidades, { type HabilidadesResultado } from "./components/ResultadoHabilidades";
import {
  calcularCaracteristicasFinales,
  obtenerLimitacionesClase,
  validarLimitesCaracteristica,
  aplicarVariaciones,
  construirDesgloseDados,
  construirDesgloseEstructurado,
  type LimitacionCaracteristica,
} from "./logic/logica";
import { construirFicha, construirUrlFicha } from "./logic/ficha";
import type { Nacionalidad } from "./interfaces/Nacionalidad";
import type { Origen } from "./interfaces/Origen";
import type { Raza } from "./interfaces/RazasInterface";
import type { Clase } from "./interfaces/ClasesInterface";
import type { Caracteristicas, NombreCaracteristica } from "./interfaces/Caracteristicas";

/** Razas que no eligen clase ni origen. */
const RAZAS_SIN_CLASE = ["SELOROK", "DEMONIOS", "DEMONIO", "SELEROK"];

/** Clases con bonus de Fuerza AA (debe mantenerse sincronizado con el cálculo). */
const CLASES_BONUS_AA = ["ARQUERO", "CASACA AZUL", "ILMIONARIO", "GUARDABOSQUES"];

const esRazaSinClase = (raza: Raza | null): boolean =>
  Boolean(raza && RAZAS_SIN_CLASE.includes(raza.nombre.toUpperCase()));

function App() {
  // Estado para los valores de los inputs numéricos de los combos
  const [inputNacionalidad, setInputNacionalidad] = useState<string>("");
  const [inputOrigen, setInputOrigen] = useState<string>("");
  type FichaTab = "generador" | "bonificaciones" | "detalles" | "strom";
  const [activeTab, setActiveTab] = useState<FichaTab>("generador");
  const fichaTabs: Array<{ key: FichaTab; label: string; icon: ReactNode }> = [
    { key: "generador", label: "GENERADOR", icon: <CasinoIcon /> },
    { key: "bonificaciones", label: "ÉXITOS", icon: <EmojiEventsIcon /> },
    { key: "strom", label: "STROM", icon: <AutoStoriesIcon /> },
    { key: "detalles", label: "COMPENDIO", icon: <MenuBookIcon /> },
  ];

  const FICHA_TABS_VALIDOS: readonly FichaTab[] = ["generador", "bonificaciones", "detalles", "strom"];

  const cambiarTab = (tab: FichaTab) => {
    // Filtra valores espurios (p.ej. acciones no-tab dentro del BottomNavigation,
    // como el enlace externo a SIS, que llevan un value distinto a los tabs reales).
    if (!FICHA_TABS_VALIDOS.includes(tab)) return;
    setActiveTab(tab);
    // Al cambiar de sección, volver arriba para ver el título/logo
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Snackbar de reemplazo de los alert() nativos
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [confirmacion, setConfirmacion] = useState<{
    titulo: string;
    texto: string;
    onAceptar: () => void;
  } | null>(null);
  // Estado para mostrar el resultado del cálculo de habilidades
  const [resultadoHabilidades, setResultadoHabilidades] = useState<HabilidadesResultado | null>(null);
  const [razas, setRazas] = useState<Raza[]>([]);
  const [clases, setClases] = useState<Clase[]>([]);
  const [nacionalidades, setNacionalidades] = useState<Nacionalidad[]>([]);
  const [origenes, setOrigenes] = useState<Origen[]>([]);
  // Estado para los orígenes filtrados según nacionalidad
  const [origenesFiltrados, setOrigenesFiltrados] = useState<Origen[]>([]);
  const [origenSeleccionado, setOrigenSeleccionado] = useState<Origen | null>(null);
  const [razaSeleccionada, setRazaSeleccionada] = useState<Raza | null>(null);
  const [claseSeleccionada, setClaseSeleccionada] = useState<Clase | null>(null);
  const [nacionalidadSeleccionada, setNacionalidadSeleccionada] = useState<Nacionalidad | null>(null);
  // Filtrar orígenes según la nacionalidad seleccionada
  useEffect(() => {
    if (!nacionalidadSeleccionada) {
      setOrigenesFiltrados(origenes);
      return;
    }
    // Extraer nombres de origen del campo origen_social
    let origenesPermitidos: string[] = [];
    if (Array.isArray(nacionalidadSeleccionada.origen_social)) {
      origenesPermitidos = nacionalidadSeleccionada.origen_social.map((o) => {
        // Ejemplo: "01-50: Noble" => "Noble"
        const partes = o.split(":");
        return partes.length > 1 ? partes[1].trim().toUpperCase() : o.trim().toUpperCase();
      });
    } else if (typeof nacionalidadSeleccionada.origen_social === "string") {
      // Si es string, puede ser una tabla especial, mostrar todos
      setOrigenesFiltrados(origenes);
      return;
    }
    // Filtrar los orígenes que coincidan con los nombres permitidos
    const filtrados = origenes.filter((origen) =>
      origenesPermitidos.includes(origen.nombre.trim().toUpperCase()),
    );
    setOrigenesFiltrados(filtrados);
  }, [nacionalidadSeleccionada, origenes]);
  const [resultado, setResultado] = useState<Caracteristicas | null>(null);
  const [desgloseDados, setDesgloseDados] = useState<Record<string, string>>({});
  const [desgloseDadosEstructurado, setDesgloseDadosEstructurado] = useState<
    Record<string, { raza?: string; clase?: string; nacionalidad?: string; total?: string }>
  >({});
  // Estado para los resultados de las tiradas
  const [tiradas, setTiradas] = useState<Record<string, string>>({});
  // Valores originales que quedaron tachados por el límite MAX de la clase.
  // Se guardan solo para poder mostrarlos tachados en rojo: el valor que
  // cuenta (y se usa al calcular) sigue siendo el corregido.
  const [tiradasTachadas, setTiradasTachadas] = useState<Record<string, string>>({});
  // Contador por característica: reinicia la animación de "tinta" al tirar.
  const [tiradasPulso, setTiradasPulso] = useState<Record<string, number>>({});
  // Estado para el checkbox "Dados min. 2"
  const [dadosMin2, setDadosMin2] = useState<boolean>(true);
  // Estado para las limitaciones de la clase actual
  const [limitaciones, setLimitaciones] = useState<LimitacionCaracteristica[]>([]);

  // Limpia las tiradas y las marcas de corrección (la ficha empieza de nuevo).
  const limpiarTiradas = () => {
    setTiradas({});
    setTiradasTachadas({});
    setTiradasPulso({});
  };

  // Función para manejar cambios en inputs con validación de límites
  const manejarCambioCaracteristica = (caracteristica: string, valor: string) => {
    const valorNumerico = parseInt(valor, 10);

    // Si es un número válido, validar límites
    if (!isNaN(valorNumerico) && limitaciones.length > 0) {
      const validacion = validarLimitesCaracteristica(
        caracteristica as NombreCaracteristica,
        valorNumerico,
        limitaciones,
      );
      if (!validacion.valido && validacion.valorCorregido !== undefined) {
        // Aplicar valor corregido automáticamente, sin mostrar alerta
        setTiradas((prev) => ({
          ...prev,
          [caracteristica]: validacion.valorCorregido!.toString(),
        }));
        // Dejar constancia del valor tachado para mostrarlo en la ficha.
        setTiradasTachadas((prev) => ({ ...prev, [caracteristica]: valor }));
        return;
      }
    }
    // Si no hay problemas, aplicar el valor normalmente
    setTiradas((prev) => ({ ...prev, [caracteristica]: valor }));
    // Un valor válido borra la corrección anterior.
    setTiradasTachadas((prev) => {
      if (!(caracteristica in prev)) return prev;
      const siguiente = { ...prev };
      delete siguiente[caracteristica];
      return siguiente;
    });
  };

  // Función para tirar dados aleatorios según el formato (ej: "2D6+3")
  // Devuelve el resultado de la tirada de dados según la fórmula
  const tirarDado = (formula: string): number => {
    // Ejemplo de fórmula: "3D6+1D10+2", "2D6+3", "1D10", "3D4-2"
    let total = 0;
    // Buscar todas las expresiones de dados (ej: 3D6, 1D10)
    const dadoRegex = /([+-]?\d+)D(\d+)/gi;
    let match;
    while ((match = dadoRegex.exec(formula)) !== null) {
      const cantidad = parseInt(match[1], 10); // puede ser negativo
      const caras = parseInt(match[2], 10);
      const signo = Math.sign(cantidad);
      for (let i = 0; i < Math.abs(cantidad); i++) {
        let dado = Math.floor(Math.random() * caras) + 1;
        if (dadosMin2 && dado < 2) dado = 2;
        total += signo * dado;
      }
    }
    // Buscar modificadores numéricos (ej: +2, -1).
    const modRegex = /([+-]\d+)(?!D)/g;
    let modMatch;
    while ((modMatch = modRegex.exec(formula)) !== null) {
      total += parseInt(modMatch[1], 10);
    }
    return total;
  };

  const puedeTirarCaracteristica = (caracteristica: string): boolean =>
    Boolean(nacionalidadSeleccionada && desgloseDadosEstructurado[caracteristica]?.total?.trim());

  /**
   * Aplica el límite MAX de la clase a un valor tirado.
   * Devuelve el valor final y, si hubo recorte, el valor original para
   * poder tacharlo en rojo en la ficha.
   */
  const aplicarLimiteClase = (
    caracteristica: string,
    valor: number,
  ): { valor: number; tachado?: string } => {
    if (limitaciones.length === 0) return { valor };
    const validacion = validarLimitesCaracteristica(
      caracteristica as NombreCaracteristica,
      valor,
      limitaciones,
    );
    if (!validacion.valido && validacion.valorCorregido !== undefined) {
      return { valor: validacion.valorCorregido, tachado: String(valor) };
    }
    return { valor };
  };

  // Genera tiradas aleatorias para cada característica (pide confirmación
  // si ya hay valores manuales, antes era window.confirm nativo)
  const generarTiradasAleatorias = () => {
    if (!resultado) return;
    if (Object.values(tiradas).some((v) => v && v.trim() !== "")) {
      setConfirmacion({
        titulo: "Generar tiradas aleatorias",
        texto:
          "¿Seguro que quieres generar tiradas aleatorias? Se borrarán los valores que hayas insertado manualmente.",
        onAceptar: ejecutarGenerarTiradas,
      });
      return;
    }
    ejecutarGenerarTiradas();
  };

  const ejecutarGenerarTiradas = () => {
    if (!resultado) return;
    const nuevasTiradas: Record<string, string> = {};
    const nuevasTachadas: Record<string, string> = {};
    Object.entries(resultado).forEach(([car, dado]) => {
      if (!puedeTirarCaracteristica(car)) {
        return;
      }

      // Igual que en la tirada individual: priorizar TOTAL estructurado.
      let formulaToUse: string | undefined;
      if (desgloseDadosEstructurado[car] && desgloseDadosEstructurado[car].total) {
        formulaToUse = desgloseDadosEstructurado[car].total.replace(/\s*ℹ$/u, "");
      } else if (typeof dado === "string") {
        formulaToUse = dado;
      } else if (desgloseDados[car]) {
        // Intentar extraer '(TOTAL: ...)' del texto de desglose como respaldo
        const m = (desgloseDados[car] as string).match(/\(TOTAL:\s*([^)]+)\)/i);
        if (m) formulaToUse = m[1];
      }

      if (formulaToUse) {
        const valorTirado = tirarDado(formulaToUse);
        // Validar límites si existen
        const { valor, tachado } = aplicarLimiteClase(car, valorTirado);
        if (tachado) nuevasTachadas[car] = tachado;
        nuevasTiradas[car] = valor.toString();
      }
    });
    setTiradas(nuevasTiradas);
    setTiradasTachadas(nuevasTachadas);
    setTiradasPulso((prev) => {
      const siguiente = { ...prev };
      Object.keys(nuevasTiradas).forEach((car) => {
        siguiente[car] = (siguiente[car] ?? 0) + 1;
      });
      return siguiente;
    });

    // Calcular habilidades automáticamente
    // --- Copia de la lógica del botón Calcular habilidades ---
    const fuerza = parseInt(nuevasTiradas["Fuerza"] || "0", 10);
    let bonusCC = "";
    if (fuerza >= 18 && fuerza <= 23) bonusCC = "+1";
    else if (fuerza >= 24 && fuerza <= 30) bonusCC = "+1D4";
    else if (fuerza >= 31 && fuerza <= 38) bonusCC = "+1D6";
    else if (fuerza >= 39 && fuerza <= 45) bonusCC = "+1D10";
    else if (fuerza >= 46) bonusCC = "+2D6";
    else bonusCC = "Sin bonus";

    const destreza = parseInt(nuevasTiradas["Destreza"] || "0", 10);
    const sumaAA = fuerza + destreza;
    let bonusAA = "NO TIENE";
    if (
      claseSeleccionada &&
      CLASES_BONUS_AA.some((c) => claseSeleccionada.nombre.toUpperCase() === c.toUpperCase())
    ) {
      if (sumaAA >= 0 && sumaAA <= 24) bonusAA = "Nada";
      else if (sumaAA >= 25 && sumaAA <= 40) bonusAA = "+1D4";
      else if (sumaAA >= 41 && sumaAA <= 52) bonusAA = "+2D4";
      else if (sumaAA >= 53) bonusAA = "2D4+1";
    }

    const int = parseInt(nuevasTiradas["Inteligencia"] || "0", 10);
    const con = parseInt(nuevasTiradas["Constitución"] || "0", 10);
    const pod = parseInt(nuevasTiradas["Poder"] || "0", 10);
    const car = parseInt(nuevasTiradas["Carisma"] || "0", 10);
    const tam = parseInt(nuevasTiradas["Tamaño"] || "0", 10);

    let conocimiento = 0;
    if (int >= 1 && int <= 10) conocimiento = int;
    else if (int >= 11 && int <= 18) conocimiento = int + 20;
    else if (int >= 19) conocimiento = int + 30;

    const percepcion = int + destreza + 10;
    const comunicacion = Math.floor(con / 2) + int + pod + car - 5;
    const agilidad = destreza * 2 + int + pod - tam - 5;
    const manipulacion = int * 2 + destreza + car - 15;
    const discrecion = int + Math.floor(fuerza / 2) + pod + destreza - tam - 5;
    const saludMental = pod + car + int + 40 - con;
    const puntosVida = Math.max(1, con + tam - 12);
    setResultadoHabilidades({
      bonusCC: `Cuerpo a cuerpo: ${bonusCC}`,
      bonusAA: `A distancia: ${bonusAA}`,
      conocimiento,
      percepcion,
      comunicacion,
      agilidad,
      manipulacion,
      discrecion,
      saludMental,
      puntosVida,
    });
  };

  useEffect(() => {
    // Carga inicial de catálogos estáticos desde /public.
    // Cargar razas
    fetch("/Razas.json")
      .then((res) => res.json())
      .then((data) => setRazas(data.razas as Raza[]));
    // Cargar clases
    fetch("/Clases.json")
      .then((res) => res.json())
      .then((data) => setClases(data.clases as Clase[]));
    //carga nacionalides
    fetch("/Nacionalidad.json")
      .then((res) => res.json())
      .then((data) => setNacionalidades(data.nacionalidades as Nacionalidad[]));
    //carga origenes
    fetch("/Origen.json")
      .then((res) => res.json())
      .then((data) => setOrigenes(data.origenes as Origen[]));
  }, []);

  useEffect(() => {
    // Recalcula fórmulas y desglose cada vez que cambia raza/clase/nacionalidad.
    // Limpiar tiradas al cambiar raza o clase
    limpiarTiradas();
    if (razaSeleccionada) {
      // Si la raza es SELOROK o DEMONIO, calcular solo con la raza, pero aplicar variaciones de nacionalidad si existen
      let resultadoBase = calcularCaracteristicasFinales(
        razaSeleccionada,
        claseSeleccionada
          ? {
              ...claseSeleccionada,
              variacion_caracteristicas: Array.isArray(claseSeleccionada.variacion_caracteristicas)
                ? claseSeleccionada.variacion_caracteristicas
                : typeof claseSeleccionada.variacion_caracteristicas === "string"
                  ? [claseSeleccionada.variacion_caracteristicas]
                  : undefined,
            }
          : undefined,
      );
      if (nacionalidadSeleccionada && nacionalidadSeleccionada.variacion_caracteristicas) {
        resultadoBase = aplicarVariaciones(resultadoBase, nacionalidadSeleccionada.variacion_caracteristicas);
      }
      setResultado(resultadoBase);
      // Construir desglose por origen (raza, clase, nacionalidad)
      const desglose = construirDesgloseDados(
        razaSeleccionada,
        claseSeleccionada
          ? {
              variacion_caracteristicas: Array.isArray(claseSeleccionada.variacion_caracteristicas)
                ? claseSeleccionada.variacion_caracteristicas
                : typeof claseSeleccionada.variacion_caracteristicas === "string"
                  ? [claseSeleccionada.variacion_caracteristicas]
                  : undefined,
              variacion_caracMINMAX: Array.isArray(claseSeleccionada.variacion_caracMINMAX)
                ? claseSeleccionada.variacion_caracMINMAX
                : undefined,
            }
          : undefined,
        nacionalidadSeleccionada || undefined,
      );
      setDesgloseDados(desglose);

      // Estructurado para render con colores
      const desgloseE = construirDesgloseEstructurado(
        razaSeleccionada,
        claseSeleccionada
          ? {
              variacion_caracteristicas: Array.isArray(claseSeleccionada.variacion_caracteristicas)
                ? claseSeleccionada.variacion_caracteristicas
                : typeof claseSeleccionada.variacion_caracteristicas === "string"
                  ? [claseSeleccionada.variacion_caracteristicas]
                  : undefined,
              variacion_caracMINMAX: Array.isArray(claseSeleccionada.variacion_caracMINMAX)
                ? claseSeleccionada.variacion_caracMINMAX
                : undefined,
            }
          : undefined,
        nacionalidadSeleccionada || undefined,
      );
      setDesgloseDadosEstructurado(desgloseE);
    } else {
      setResultado(null);
      setDesgloseDados({});
    }
  }, [razaSeleccionada, claseSeleccionada, nacionalidadSeleccionada]);

  // Actualiza límites MIN/MAX de características según la clase seleccionada.
  useEffect(() => {
    if (claseSeleccionada) {
      const nuevasLimitaciones = obtenerLimitacionesClase(claseSeleccionada);
      setLimitaciones(nuevasLimitaciones);
    } else {
      setLimitaciones([]);
    }
  }, [claseSeleccionada]);

  const tituloSeccion =
    activeTab === "generador"
      ? "Generador de Fichas"
      : activeTab === "bonificaciones"
        ? "Lista de Exitos"
        : activeTab === "strom"
          ? "STROM"
          : "Compendio";

  const fichaContainerClass =
    activeTab === "detalles" ? "ficha-container ficha-container--wide" : "ficha-container";

  // La leyenda solo nombra los colores que la tabla está usando de verdad:
  // una leyenda con entradas que no aparecen en pantalla es ruido.
  const origenesDados = (
    [
      ["raza", "Raza", "dado-raza"],
      ["clase", "Clase", "dado-clase"],
      ["nacionalidad", "Nacionalidad", "dado-nacion"],
      ["total", "TOTAL", "dado-total"],
    ] as const
  ).filter(([clave]) =>
    Object.values(desgloseDadosEstructurado).some((fila) => Boolean(fila[clave])),
  );

  // Notas impresas bajo cada casilla: el reglamento que el jugador necesita.
  const notaClase = claseSeleccionada
    ? [
        ...(claseSeleccionada.variacion_caracteristicas ?? []),
        ...(claseSeleccionada.variacion_caracMINMAX ?? []),
      ].join(" · ") || null
    : null;

  const notaNacionalidad = nacionalidadSeleccionada
    ? [
        `Tira 1d100 entre ${nacionalidadSeleccionada.minimo} y ${nacionalidadSeleccionada.maximo}`,
        ...(nacionalidadSeleccionada.variacion_caracteristicas ?? []),
      ].join(" · ")
    : null;

  const notaOrigen = origenSeleccionado
    ? [
        ...(origenSeleccionado.variacion_habilidades ?? []),
        ...Object.entries(origenSeleccionado.variacion_bonus_combate ?? {}).map(
          ([tipo, valor]) => `${tipo} ${valor}`,
        ),
      ].join(" · ") || null
    : null;

  // Abre la hoja de personaje imprimible (ficha_strom.html) en una pestaña
  // nueva, ya rellena con los datos del personaje que se acaba de calcular.
  const abrirFichaRellena = () => {
    if (!resultadoHabilidades) return;
    const payload = construirFicha({
      tiradas,
      habilidades: resultadoHabilidades,
      raza: razaSeleccionada,
      clase: claseSeleccionada,
      nacionalidad: nacionalidadSeleccionada,
      origen: origenSeleccionado,
    });
    const ventana = window.open(construirUrlFicha(payload), "_blank");
    if (!ventana) {
      setMensaje(
        "El navegador ha bloqueado la ventana nueva. Permite las ventanas emergentes para este sitio.",
      );
      return;
    }
    ventana.opener = null;
  };

  return (
    <>
      <header className="app-topbar">
        <div className="app-brand">
          <img src="/logo.webp" alt="StromRol" className="app-brand-logo" />
          <span className="app-brand-name">StromRol</span>
        </div>
        <nav className="app-topbar-tabs" aria-label="Secciones del generador">
          {fichaTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`ficha-tab-btn ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => cambiarTab(tab.key)}
            >
              <span className="ficha-tab-btn-icon">{tab.icon}</span>
              <span className="ficha-tab-btn-label">{tab.label}</span>
            </button>
          ))}
          <a
            href="https://yeicogm.github.io/SIS/"
            target="_blank"
            rel="noopener noreferrer"
            className="ficha-tab-btn ficha-tab-btn--external"
            aria-label="Abrir Sistema de Iniciativa (SIS) en una pestaña nueva"
          >
            <span className="ficha-tab-btn-icon">
              <BoltIcon />
            </span>
            <span className="ficha-tab-btn-label">SIS</span>
          </a>
        </nav>
      </header>

      <main className={fichaContainerClass}>
        {activeTab !== "detalles" && activeTab !== "strom" && (
          <h2 className="ficha-title">{tituloSeccion}</h2>
        )}

        <GeneradorSection isActive={activeTab === "generador"}>
          {/* Paso 1 · Raza */}
          <div className="ficha-select-group" data-paso="1" data-nombre="Raza">
            <div className="ficha-paso">
              <span className="ficha-paso-num">1</span>
              <span className="ficha-paso-nombre">Raza</span>
            </div>
            <div className="ficha-campo">
              <div className="ficha-combo-row">
                <Select
                  id="raza-select"
                  className={`ficha-select ${razaSeleccionada ? "seleccion-raza" : ""}`}
                  title="Selecciona una raza"
                  displayEmpty
                  value={razaSeleccionada?.nombre || ""}
                  onChange={(e: SelectChangeEvent) => {
                    const r = razas.find((r) => r.nombre === e.target.value);
                    setRazaSeleccionada(r || null);
                    setResultadoHabilidades(null); // Oculta resultados de habilidades
                    setNacionalidadSeleccionada(null); // Deselecciona nacionalidad al cambiar raza
                    if (r && RAZAS_SIN_CLASE.includes(r.nombre.toUpperCase())) {
                      setClaseSeleccionada(null);
                    }
                  }}
                >
                  <MenuItem value="">
                    <em>Raza</em>
                  </MenuItem>
                  {razas.map((r) => (
                    <MenuItem key={r.nombre} value={r.nombre}>
                      {r.nombre.toUpperCase()}
                    </MenuItem>
                  ))}
                </Select>
                <button
                  type="button"
                  className="ficha-dado-btn"
                  title="Seleccionar raza aleatoria"
                  aria-label="Seleccionar raza aleatoria"
                  disabled={razas.length === 0}
                  onClick={() => {
                    if (razas.length === 0) return;
                    const idx = Math.floor(Math.random() * razas.length);
                    const r = razas[idx];
                    setRazaSeleccionada(r);
                    setResultadoHabilidades(null);
                    setNacionalidadSeleccionada(null);
                    if (esRazaSinClase(r)) {
                      setClaseSeleccionada(null);
                    }
                    setMensaje(`Raza aleatoria: ${r.nombre}`);
                  }}
                >
                  <CasinoIcon />
                </button>
              </div>
            </div>
          </div>

          {/* Paso 2 · Clase */}
          <div className="ficha-select-group" data-paso="2" data-nombre="Clase">
            <div className="ficha-paso">
              <span className="ficha-paso-num">2</span>
              <span className="ficha-paso-nombre">Clase</span>
            </div>
            <div className="ficha-campo">
              <div className="ficha-combo-row">
                <Select
                  id="clase-select"
                  className={`ficha-select ${claseSeleccionada ? "seleccion-clase" : ""}`}
                  title="Selecciona una clase"
                  displayEmpty
                  value={claseSeleccionada?.nombre || ""}
                  onChange={(e: SelectChangeEvent) => {
                    const c = clases.find((c) => c.nombre === e.target.value);
                    setClaseSeleccionada(c || null);
                    limpiarTiradas(); // Limpiar tiradas al cambiar la clase
                    setResultadoHabilidades(null); // Oculta resultados de habilidades
                    setNacionalidadSeleccionada(null); // Deselecciona nacionalidad
                    setOrigenSeleccionado(null); // Limpia el origen seleccionado
                  }}
                  disabled={esRazaSinClase(razaSeleccionada)}
                >
                  <MenuItem value="">
                    <em>Clase</em>
                  </MenuItem>
                  {clases.map((c) => (
                    <MenuItem key={c.nombre} value={c.nombre}>
                      {c.nombre.toUpperCase()}
                    </MenuItem>
                  ))}
                </Select>
                <button
                  type="button"
                  className="ficha-dado-btn"
                  title="Seleccionar clase aleatoria"
                  aria-label="Seleccionar clase aleatoria"
                  disabled={clases.length === 0 || esRazaSinClase(razaSeleccionada)}
                  onClick={() => {
                    if (clases.length === 0 || esRazaSinClase(razaSeleccionada)) return;
                    const idx = Math.floor(Math.random() * clases.length);
                    const c = clases[idx];
                    setClaseSeleccionada(c);
                    limpiarTiradas();
                    setResultadoHabilidades(null);
                    setNacionalidadSeleccionada(null);
                    setOrigenSeleccionado(null);
                    setMensaje(`Clase aleatoria: ${c.nombre}`);
                  }}
                >
                  <CasinoIcon />
                </button>
              </div>
              {notaClase && (
                <p className="ficha-campo-sub">
                  <b>Clase:</b> {notaClase}
                </p>
              )}
            </div>
          </div>

          {/* Paso 3 · Nacionalidad */}
          <div className="ficha-select-group" data-paso="3" data-nombre="Nacionalidad">
            <div className="ficha-paso">
              <span className="ficha-paso-num">3</span>
              <span className="ficha-paso-nombre">Nacionalidad</span>
            </div>
            <div className="ficha-campo">
              <div className="ficha-combo-row">
                <Select
                  id="nacionalidad-select"
                  className={`ficha-select ${nacionalidadSeleccionada ? "seleccion-nacion" : ""}`}
                  title="Selecciona una nacionalidad"
                  displayEmpty
                  value={nacionalidadSeleccionada?.nombre || ""}
                  onChange={(e: SelectChangeEvent) => {
                    const n = nacionalidades.find((n) => n.nombre === e.target.value);
                    setNacionalidadSeleccionada(n || null);
                    limpiarTiradas(); // Limpiar tiradas al cambiar nacionalidad
                    setResultadoHabilidades(null); // Oculta resultados de habilidades
                    setOrigenSeleccionado(null); // Limpia origen al cambiar nacionalidad
                    setInputNacionalidad(""); // Limpiar input de nacionalidad siempre que cambie el combo
                    setInputOrigen(""); // Limpiar input de origen también
                  }}
                  disabled={!razaSeleccionada}
                >
                  <MenuItem value="">
                    <em>Nacionalidad</em>
                  </MenuItem>
                  {nacionalidades.map((n) => (
                    <MenuItem key={n.nombre} value={n.nombre}>
                      {n.nombre}
                    </MenuItem>
                  ))}
                </Select>
                <Tooltip title="Introduce un número entre 1 y 100 para seleccionar nacionalidad" arrow>
                  <input
                    type="number"
                    maxLength={3}
                    className="combo-mini-input"
                    placeholder="###"
                    value={inputNacionalidad}
                    onChange={(e) => {
                      setInputNacionalidad(e.target.value);
                      const valor = parseInt(e.target.value, 10);
                      if (isNaN(valor)) return;
                      let resultado = null;
                      for (const n of nacionalidades) {
                        // Mismo criterio de lectura de rangos que en la tirada aleatoria.
                        let min = parseInt(n.minimo, 10);
                        let max = parseInt(n.maximo, 10);
                        if (n.minimo === "00") min = 100;
                        if (n.maximo === "00") max = 100;
                        if (min > max) [min, max] = [max, min];
                        if (valor >= min && valor <= max) {
                          resultado = n;
                          break;
                        }
                        if (valor === 100 && (n.minimo === "00" || n.maximo === "00")) {
                          resultado = n;
                          break;
                        }
                      }
                      setNacionalidadSeleccionada(resultado || null);
                      limpiarTiradas();
                      setResultadoHabilidades(null);
                      setOrigenSeleccionado(null);
                      if (e.target.value === "") setInputNacionalidad("");
                    }}
                    disabled={!razaSeleccionada}
                    aria-label="Tirada de nacionalidad"
                  />
                </Tooltip>
                <button
                  type="button"
                  className="ficha-dado-btn"
                  title="Tirar dado de nacionalidad"
                  aria-label="Tirar dado de nacionalidad"
                  disabled={!razaSeleccionada}
                  onClick={() => {
                    // Lanzar número aleatorio entre 1 y 100
                    const tirada = Math.floor(Math.random() * 100) + 1;
                    // Buscar nacionalidad correspondiente
                    let encontrado = null;
                    for (const n of nacionalidades) {
                      // Convención de tablas: "00" representa 100.
                      let min = parseInt(n.minimo, 10);
                      let max = parseInt(n.maximo, 10);
                      if (n.minimo === "00") min = 100;
                      if (n.maximo === "00") max = 100;
                      // Si el rango es invertido (ej: Org: 00-00)
                      if (min > max) {
                        [min, max] = [max, min];
                      }
                      if (tirada >= min && tirada <= max) {
                        encontrado = n;
                        break;
                      }
                      // Para rangos que incluyen 100 como "00"
                      if (tirada === 100 && (n.minimo === "00" || n.maximo === "00")) {
                        encontrado = n;
                        break;
                      }
                    }
                    if (encontrado) {
                      setNacionalidadSeleccionada(encontrado);
                      limpiarTiradas();
                      setResultadoHabilidades(null);
                      setOrigenSeleccionado(null);
                      setMensaje(`Tirada: ${tirada} → Nacionalidad: ${encontrado.nombre}`);
                    } else {
                      setMensaje(`Tirada: ${tirada} → No se encontró nacionalidad.`);
                    }
                  }}
                >
                  <CasinoIcon />
                </button>
              </div>
              {notaNacionalidad && (
                <p className="ficha-campo-sub">
                  <b>Nacionalidad:</b> {notaNacionalidad}
                </p>
              )}
            </div>
          </div>

          {/* Paso 4 · Origen */}
          <div className="ficha-select-group" data-paso="4" data-nombre="Origen">
            <div className="ficha-paso">
              <span className="ficha-paso-num">4</span>
              <span className="ficha-paso-nombre">Origen</span>
            </div>
            <div className="ficha-campo">
              <div className="ficha-combo-row">
                <Select
                  id="origen-select"
                  className="ficha-select"
                  title="Selecciona un origen"
                  displayEmpty
                  value={origenSeleccionado?.nombre || ""}
                  onChange={(e: SelectChangeEvent) => {
                    const o = origenesFiltrados.find((o) => o.nombre === e.target.value);
                    setOrigenSeleccionado(o || null);
                    limpiarTiradas(); // Limpiar tiradas al cambiar origen
                    setResultadoHabilidades(null); // Oculta resultados de habilidades
                    setInputOrigen(""); // Limpiar input de origen siempre que cambie el combo
                  }}
                  disabled={!nacionalidadSeleccionada}
                >
                  <MenuItem value="">
                    <em>Origen</em>
                  </MenuItem>
                  {origenesFiltrados.map((o) => (
                    <MenuItem key={o.nombre} value={o.nombre}>
                      {o.nombre}
                    </MenuItem>
                  ))}
                </Select>
                <Tooltip title="Introduce un número entre 1 y 100 para seleccionar origen" arrow>
                  <input
                    type="number"
                    maxLength={3}
                    className="combo-mini-input"
                    placeholder="###"
                    value={inputOrigen}
                    onChange={(e) => {
                      setInputOrigen(e.target.value);
                      if (!nacionalidadSeleccionada) return;
                      const valor = parseInt(e.target.value, 10);
                      if (isNaN(valor)) return;
                      const origenSocial = nacionalidadSeleccionada.origen_social;
                      if (!Array.isArray(origenSocial)) return;
                      let origenNombre = null;
                      // Igual que la tirada automática, pero usando el valor introducido por el usuario.
                      for (const rango of origenSocial) {
                        const partes = rango.split(":");
                        if (partes.length < 2) continue;
                        const rangoStr = partes[0].trim();
                        const nombre = partes[1].trim();
                        let [minStr, maxStr] = rangoStr.split("-");
                        minStr = minStr.trim();
                        maxStr = maxStr.trim();
                        let min = parseInt(minStr, 10);
                        let max = parseInt(maxStr, 10);
                        if (minStr === "00") min = 100;
                        if (maxStr === "00") max = 100;
                        if (min > max) [min, max] = [max, min];
                        if (valor >= min && valor <= max) {
                          origenNombre = nombre.toUpperCase();
                          break;
                        }
                        if (valor === 100 && (minStr === "00" || maxStr === "00")) {
                          origenNombre = nombre.toUpperCase();
                          break;
                        }
                      }
                      if (origenNombre) {
                        const origenObj = origenesFiltrados.find(
                          (o) => o.nombre.trim().toUpperCase() === origenNombre,
                        );
                        setOrigenSeleccionado(origenObj || null);
                        limpiarTiradas();
                        setResultadoHabilidades(null);
                        if (e.target.value === "") setInputOrigen("");
                      }
                    }}
                    disabled={!nacionalidadSeleccionada}
                    aria-label="Tirada de origen"
                  />
                </Tooltip>
                <button
                  type="button"
                  className="ficha-dado-btn"
                  title="Tirar dado de origen"
                  aria-label="Tirar dado de origen"
                  disabled={!nacionalidadSeleccionada}
                  onClick={() => {
                    if (!nacionalidadSeleccionada) return;
                    const tirada = Math.floor(Math.random() * 100) + 1;
                    const origenSocial = nacionalidadSeleccionada.origen_social;
                    if (!Array.isArray(origenSocial)) {
                      setMensaje("La nacionalidad seleccionada no tiene tabla de origen social válida.");
                      return;
                    }
                    let origenNombre = null;
                    // Recorre entradas tipo "01-50: Noble" para resolver el origen por rango.
                    for (const rango of origenSocial) {
                      // Ejemplo: "01-50: Noble"
                      const partes = rango.split(":");
                      if (partes.length < 2) continue;
                      const rangoStr = partes[0].trim();
                      const nombre = partes[1].trim();
                      let [minStr, maxStr] = rangoStr.split("-");
                      minStr = minStr.trim();
                      maxStr = maxStr.trim();
                      let min = parseInt(minStr, 10);
                      let max = parseInt(maxStr, 10);
                      if (minStr === "00") min = 100;
                      if (maxStr === "00") max = 100;
                      if (min > max) [min, max] = [max, min];
                      if (tirada >= min && tirada <= max) {
                        origenNombre = nombre.toUpperCase();
                        break;
                      }
                      if (tirada === 100 && (minStr === "00" || maxStr === "00")) {
                        origenNombre = nombre.toUpperCase();
                        break;
                      }
                    }
                    if (origenNombre) {
                      // Buscar el objeto origen en origenesFiltrados
                      const origenObj = origenesFiltrados.find(
                        (o) => o.nombre.trim().toUpperCase() === origenNombre,
                      );
                      if (origenObj) {
                        setOrigenSeleccionado(origenObj);
                        limpiarTiradas();
                        setResultadoHabilidades(null);
                        setMensaje(`Tirada: ${tirada} → Origen: ${origenObj.nombre}`);
                      } else {
                        setMensaje(
                          `Tirada: ${tirada} → Origen encontrado en tabla: ${origenNombre}, pero no existe en el combo.`,
                        );
                      }
                    } else {
                      setMensaje(`Tirada: ${tirada} → No se encontró origen.`);
                    }
                  }}
                >
                  <CasinoIcon />
                </button>
              </div>
              {notaOrigen && (
                <p className="ficha-campo-sub">
                  <b>Origen:</b> {notaOrigen}
                </p>
              )}
            </div>
          </div>

          {/* Dados que debe tirar el jugador - Debajo de los combos */}
          {resultado && (
            <div className="ficha-resultado">
              <div className="ficha-resultado-head">
                <h3 className="ficha-resultado-title">Dados que debe tirar el jugador:</h3>
                {origenesDados.length > 0 && (
                  <div className="ficha-dados-legend">
                    {origenesDados.map(([clave, etiqueta, clase]) => (
                      <span key={clave} className="legend-item">
                        <span className={`legend-dot ${clase}`} aria-hidden></span>
                        {etiqueta}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <ul className="ficha-resultado-list">
                {Object.entries(resultado).map(([car, dado]) => (
                  <li key={car} className="ficha-resultado-item">
                    <b className="ficha-resultado-carac">{car}:</b>{" "}
                    <span className="ficha-resultado-dado">
                      {desgloseDadosEstructurado[car] ? (
                        <>
                          {desgloseDadosEstructurado[car].raza && (
                            <span className="dado-raza">{desgloseDadosEstructurado[car].raza}</span>
                          )}
                          {desgloseDadosEstructurado[car].clase && (
                            <>
                              <span className="dado-sep"> + </span>
                              <span className="dado-clase">{desgloseDadosEstructurado[car].clase}</span>
                            </>
                          )}
                          {desgloseDadosEstructurado[car].nacionalidad && (
                            <>
                              <span className="dado-sep"> + </span>
                              <span className="dado-nacion">
                                {desgloseDadosEstructurado[car].nacionalidad}
                              </span>
                            </>
                          )}
                          {desgloseDadosEstructurado[car].total && (
                            <span className="dado-total">
                              {" "}
                              &nbsp;(TOTAL: {desgloseDadosEstructurado[car].total})
                            </span>
                          )}
                        </>
                      ) : (
                        desgloseDados[car] || dado
                      )}
                    </span>
                    <span className="ficha-tirada-zona">
                      {tiradasTachadas[car] && (
                        <span
                          className="ficha-correccion"
                          title={`Se escribió ${tiradasTachadas[car]}, pero la clase limita ${car} a ${tiradas[car]}.`}
                        >
                          <span
                            className={`ficha-correccion-original${
                              tiradasTachadas[car].length > 2 ? " largo" : ""
                            }`}
                            aria-hidden="true"
                          >
                            {tiradasTachadas[car]}
                          </span>
                        </span>
                      )}
                      <span className="ficha-tirada-anim" key={`${car}-${tiradasPulso[car] ?? 0}`}>
                        <input
                          type="number"
                          min="1"
                          className={`ficha-resultado-input ficha-resultado-input-grande${
                            tiradasPulso[car] ? " es-tinta" : ""
                          }${tiradasTachadas[car] ? " es-corregida" : ""}`}
                          placeholder="Tirada"
                          value={tiradas[car] || ""}
                          onChange={(e) => {
                            manejarCambioCaracteristica(car, e.target.value);
                          }}
                          aria-label={`Tirada para ${car}${
                            tiradasTachadas[car]
                              ? ` (corregida: se escribió ${tiradasTachadas[car]}, la clase la limita a ${tiradas[car]})`
                              : ""
                          }`}
                        />
                      </span>
                    </span>
                    <button
                      type="button"
                      className="ficha-dado-btn"
                      title={`Tirar ${car}`}
                      aria-label={`Tirar ${car}`}
                      disabled={!puedeTirarCaracteristica(car)}
                      onClick={() => {
                        if (!puedeTirarCaracteristica(car)) return;
                        // Determinar fórmula: preferir TOTAL del desglose estructurado si existe
                        const totalFromEstructurado =
                          desgloseDadosEstructurado[car] && desgloseDadosEstructurado[car].total
                            ? desgloseDadosEstructurado[car].total.replace(/\s*ℹ$/u, "")
                            : undefined;
                        const formula =
                          totalFromEstructurado ??
                          (typeof dado === "string" ? dado : desgloseDados[car] || "");

                        let valor = 0;
                        try {
                          valor = formula ? tirarDado(formula) : 0;
                        } catch {
                          valor = 0;
                        }
                        // Validar límites si existen
                        const { valor: valorFinal, tachado } = aplicarLimiteClase(car, valor);
                        setTiradas((prev) => ({
                          ...prev,
                          [car]: valorFinal.toString(),
                        }));
                        setTiradasTachadas((prev) => {
                          const siguiente = { ...prev };
                          if (tachado) siguiente[car] = tachado;
                          else delete siguiente[car];
                          return siguiente;
                        });
                        setTiradasPulso((prev) => ({ ...prev, [car]: (prev[car] ?? 0) + 1 }));
                      }}
                    >
                      <CasinoIcon />
                    </button>
                  </li>
                ))}
              </ul>

              {/* Checkbox justo encima de los botones */}
              <div className="ficha-dadosmin2-group">
                <label className="ficha-dadosmin-label">
                  <input
                    type="checkbox"
                    checked={dadosMin2}
                    onChange={(e) => setDadosMin2(e.target.checked)}
                    className="ficha-dadosmin-checkbox"
                    aria-label="Activar dados mínimo 2"
                  />
                  Dados min. 2
                </label>
              </div>
              {/* Botones juntos */}
              <div className="ficha-botones-group">
                <button
                  className="ficha-calcular-btn"
                  onClick={generarTiradasAleatorias}
                  disabled={!nacionalidadSeleccionada || Object.keys(resultado || {}).length === 0}
                  aria-label="Generar tiradas aleatorias"
                >
                  Generar tiradas aleatorias
                </button>
                <button
                  className="ficha-habilidades-btn"
                  disabled={
                    Object.keys(resultado || {}).length === 0 ||
                    Object.entries(resultado || {}).some(([car]) => !tiradas[car])
                  }
                  onClick={() => {
                    // Cálculo de habilidades a partir de las tiradas ingresadas
                    // Cálculo del bonus de fuerza CC
                    const fuerza = parseInt(tiradas["Fuerza"] || "0", 10);
                    let bonusCC = "";
                    if (fuerza >= 18 && fuerza <= 23) bonusCC = "+1";
                    else if (fuerza >= 24 && fuerza <= 30) bonusCC = "+1D4";
                    else if (fuerza >= 31 && fuerza <= 38) bonusCC = "+1D6";
                    else if (fuerza >= 39 && fuerza <= 45) bonusCC = "+1D10";
                    else if (fuerza >= 46) bonusCC = "+2D6";
                    else bonusCC = "Sin bonus";

                    // Cálculo del bonus de fuerza AA (solo ciertas clases)
                    const destreza = parseInt(tiradas["Destreza"] || "0", 10);
                    const sumaAA = fuerza + destreza;
                    let bonusAA = "NO TIENE";
                    if (
                      claseSeleccionada &&
                      CLASES_BONUS_AA.some((c) => claseSeleccionada.nombre.toUpperCase() === c.toUpperCase())
                    ) {
                      if (sumaAA >= 0 && sumaAA <= 24) bonusAA = "Nada";
                      else if (sumaAA >= 25 && sumaAA <= 40) bonusAA = "+1D4";
                      else if (sumaAA >= 41 && sumaAA <= 52) bonusAA = "+2D4";
                      else if (sumaAA >= 53) bonusAA = "2D4+1";
                    }

                    // Obtener todas las características necesarias
                    const int = parseInt(tiradas["Inteligencia"] || "0", 10);
                    const con = parseInt(tiradas["Constitución"] || "0", 10);
                    const pod = parseInt(tiradas["Poder"] || "0", 10);
                    const car = parseInt(tiradas["Carisma"] || "0", 10);
                    const tam = parseInt(tiradas["Tamaño"] || "0", 10);

                    // CONOCIMIENTO
                    let conocimiento = 0;
                    if (int >= 1 && int <= 10) conocimiento = int;
                    else if (int >= 11 && int <= 18) conocimiento = int + 20;
                    else if (int >= 19) conocimiento = int + 30;

                    // PERCEPCION
                    const percepcion = int + destreza + 10;

                    // COMUNICACIÓN
                    const comunicacion = Math.floor(con / 2) + int + pod + car - 5;

                    // AGILIDAD
                    const agilidad = destreza * 2 + int + pod - tam - 5;

                    // MANIPULACION
                    const manipulacion = int * 2 + destreza + car - 15;

                    // DISCRECION
                    const discrecion = int + Math.floor(fuerza / 2) + pod + destreza - tam - 5;

                    // SALUD MENTAL
                    const saludMental = pod + car + int + 40 - con;

                    // Mostrar todos los resultados
                    setResultadoHabilidades({
                      bonusCC: `Cuerpo a cuerpo: ${bonusCC}`,
                      bonusAA: `A distancia: ${bonusAA}`,
                      conocimiento,
                      percepcion,
                      comunicacion,
                      agilidad,
                      manipulacion,
                      discrecion,
                      saludMental,
                      puntosVida: Math.max(1, con + tam - 12),
                    });
                  }}
                  aria-label="Calcular habilidades"
                >
                  Calcular habilidades
                </button>
                {/* La hoja de personaje solo tiene sentido con las habilidades ya calculadas */}
                {resultadoHabilidades && (
                  <button
                    type="button"
                    className="ficha-ficha-btn"
                    onClick={abrirFichaRellena}
                    aria-label="Abrir la hoja de personaje con los datos calculados"
                  >
                    Ver ficha de personaje
                  </button>
                )}
              </div>
              {resultadoHabilidades && (
                <p className="ficha-ficha-nota">
                  «Ver ficha de personaje» abre <b>ficha_strom.html</b> en una pestaña nueva con las
                  características, las habilidades derivadas, los P.V. y la salud mental ya
                  rellenados.
                </p>
              )}
              {/* Mostrar variacion_carac_info si existe y tiene contenido útil (no vacío, no null, no undefined, no array vacío) */}
              {claseSeleccionada?.variacion_carac_info &&
                ((typeof claseSeleccionada.variacion_carac_info === "string" &&
                  claseSeleccionada.variacion_carac_info.trim() !== "") ||
                  (Array.isArray(claseSeleccionada.variacion_carac_info) &&
                    claseSeleccionada.variacion_carac_info.length > 0) ||
                  (typeof claseSeleccionada.variacion_carac_info === "number" &&
                    !isNaN(claseSeleccionada.variacion_carac_info))) && (
                  <div className="ficha-resultado-info">
                    <b>Info adicional de dados:</b>{" "}
                    {Array.isArray(claseSeleccionada.variacion_carac_info)
                      ? claseSeleccionada.variacion_carac_info.join(", ")
                      : claseSeleccionada.variacion_carac_info}
                  </div>
                )}
            </div>
          )}

          {/* Sección de resultado de habilidades */}
          {resultadoHabilidades && (
            <ResultadoHabilidades
              resultado={resultadoHabilidades}
              origen={origenSeleccionado}
              clase={claseSeleccionada}
              raza={razaSeleccionada}
            />
          )}

          {/* Información de la clase seleccionada */}
          {razaSeleccionada &&
          ["SELOROK", "DEMONIO", "SELOROKS", "DEMONIOS"].includes(razaSeleccionada.nombre.toUpperCase())
            ? null
            : claseSeleccionada && <ClaseInfo clase={claseSeleccionada} />}

          {/* Información de la raza seleccionada */}
          {razaSeleccionada && <RazaInfo raza={razaSeleccionada} />}

          {/* Información de la nacionalidad seleccionada */}
          {nacionalidadSeleccionada && <NacionalidadInfo nacionalidad={nacionalidadSeleccionada} />}

          {/* Información del origen seleccionado */}
          {origenSeleccionado && <OrigenInfo origen={origenSeleccionado} />}
        </GeneradorSection>

        <StromSection isActive={activeTab === "strom"} />

        <ListaExitosSection
          isActive={activeTab === "bonificaciones"}
          emptyMessage="Aún no hay personajes en la lista de éxitos."
        />

        <CompendioSection isActive={activeTab === "detalles"} />
        <footer className="app-footer">
          <p>© 2026 StromRol.</p>
        </footer>
      </main>

      {/* Navegación inferior tipo app (móvil) */}
      <BottomNavigation
        className="app-bottomnav"
        showLabels
        value={activeTab}
        onChange={(_, nuevo: string) => cambiarTab(nuevo as FichaTab)}
        aria-label="Navegación principal"
      >
        {fichaTabs.map((tab) => (
          <BottomNavigationAction
            key={tab.key}
            value={tab.key}
            label={
              tab.key === "bonificaciones" ? "Éxitos" : tab.label.charAt(0) + tab.label.slice(1).toLowerCase()
            }
            icon={tab.icon}
          />
        ))}
        <BottomNavigationAction
          value="sis"
          aria-label="Abrir Sistema de Iniciativa (SIS) en una pestaña nueva"
          label="SIS"
          icon={<BoltIcon />}
          onClick={() => window.open("https://yeicogm.github.io/SIS/", "_blank", "noopener,noreferrer")}
        />
      </BottomNavigation>

      {/* Feedback de acciones (sustituye a los alert() nativos) */}
      <Snackbar
        open={mensaje !== null}
        autoHideDuration={4500}
        onClose={() => setMensaje(null)}
        message={mensaje}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      />

      {/* Confirmación de acciones destructivas (sustituye a window.confirm) */}
      <Dialog
        open={confirmacion !== null}
        onClose={() => setConfirmacion(null)}
        aria-labelledby="dialogo-confirmacion-title"
      >
        <DialogTitle id="dialogo-confirmacion-title">{confirmacion?.titulo}</DialogTitle>
        <DialogContent>
          <DialogContentText>{confirmacion?.texto}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmacion(null)} color="inherit">
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              confirmacion?.onAceptar();
              setConfirmacion(null);
            }}
          >
            Aceptar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

// Fecha de última actualización visible en la web
function FechaActualizacion() {
  return (
    <div className="fecha-actualizacion">
      <div>Última actualización: 11 de Octubre de 2026</div>
      <div className="github-link-wrapper">
        <a
          href="https://github.com/Yeicogm/StromRol"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub - Yeicogm/StromRol"
          className="github-link"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.387.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.744.083-.729.083-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.775.418-1.305.76-1.605-2.665-.3-5.466-1.335-5.466-5.93 0-1.31.47-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.28-1.553 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.43.372.81 1.102.81 2.222 0 1.605-.015 2.898-.015 3.293 0 .315.21.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
        </a>
      </div>
    </div>
  );
}

export default function AppConFecha() {
  return (
    <>
      <App />
      <FechaActualizacion />
    </>
  );
}
