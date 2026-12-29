/**
 * Relleno de la hoja de personaje imprimible (`public/ficha_strom.html`).
 *
 * Este módulo es puro: traduce los datos del generador (tiradas, habilidades
 * derivadas, raza, clase, nacionalidad y origen) a los campos de la hoja y los
 * empaqueta para poder mandarlos en la URL de la ficha.
 *
 * Lo que NO se rellena (lo decide el jugador): nombre, sexo, edad, PR,
 * INT. libre, jugador, puntos sin usar, herida grave y los valores de ataque,
 * daño y parada de cada arma.
 */

import type { Clase } from "../interfaces/ClasesInterface";
import type { Nacionalidad } from "../interfaces/Nacionalidad";
import type { Origen } from "../interfaces/Origen";
import type { Raza } from "../interfaces/RazasInterface";

/** Ruta de la hoja dentro del sitio: Vite sirve `public/` en la raíz. */
export const FICHA_URL = "/ficha_strom.html";

/** Valores de la hoja: texto a escribir o casilla a marcar. */
export type FichaPayload = Record<string, string | boolean>;

/** Habilidades derivadas que calcula el generador (botón "Calcular habilidades"). */
export type HabilidadesDerivadas = {
  conocimiento: number;
  percepcion: number;
  comunicacion: number;
  agilidad: number;
  manipulacion: number;
  discrecion: number;
  saludMental: number;
  puntosVida: number;
};

/** Todo lo que la hoja necesita saber del personaje generado. */
export type DatosFicha = {
  /** Característica -> valor de la tirada ya introducido por el jugador. */
  tiradas: Record<string, string>;
  /** Resultado del cálculo de habilidades. */
  habilidades: HabilidadesDerivadas;
  raza: Raza | null;
  clase: Clase | null;
  nacionalidad: Nacionalidad | null;
  origen: Origen | null;
  /** Fecha de creación de la ficha; por defecto, hoy. */
  fecha?: Date;
};

/** Características en el mismo orden en que aparecen en la hoja. */
const ORDEN_CARACTERISTICAS = [
  "Fuerza",
  "Constitución",
  "Tamaño",
  "Inteligencia",
  "Poder",
  "Destreza",
  "Carisma",
] as const;

/**
 * Habilidades concretas de la hoja: clave normalizada -> input de valor.
 * La clave se obtiene con `normalizar` (minúsculas, sin acentos ni signos).
 */
const HABILIDADES_FICHA: Record<string, string> = {
  // Conocimiento
  evaluaruntesoro: "con1-v",
  primerosauxilios: "con2-v",
  cartografia: "con3-v",
  memorizar: "con4-v",
  musicayleyendas: "con5-v",
  navegar: "con6-v",
  conocimientodeplantas: "con7-v",
  conocimientodelosvenenos: "con8-v",
  artesanado: "con9-v",
  // Comunicación
  cantar: "com1-v",
  credito: "com2-v",
  elocuencia: "com3-v",
  persuadir: "com4-v",
  // Manipulación
  forzarcerraduras: "man1-v",
  hacerdeshacernudos: "man2-v",
  juegosdemanos: "man3-v",
  malabares: "man4-v",
  montardesmontartrampas: "man5-v",
  // Percepción
  buscar: "per1-v",
  degustar: "per2-v",
  equilibrio: "per3-v",
  escuchar: "per4-v",
  olfatear: "per5-v",
  seguirrastros: "per6-v",
  ver: "per7-v",
  // Agilidad
  equitacion: "agi1-v",
  evitar: "agi2-v",
  hacervolteretas: "agi3-v",
  nadar: "agi4-v",
  saltar: "agi5-v",
  trepar: "agi6-v",
  // Discreción
  disimular: "dis1-v",
  emboscada: "dis2-v",
  esconderse: "dis3-v",
  movimientosilencioso: "dis4-v",
  robarbolsas: "dis5-v",
};

/**
 * Grupos de la hoja (el campo "Bonus" de cada bloque): clave normalizada ->
 * input del bonus. Un bonus de grupo no cabe en una fila concreta, así que se
 * anota en las notas de la hoja.
 */
const GRUPOS_FICHA: Record<string, string> = {
  conocimiento: "bonus-con",
  percepcion: "bonus-per",
  comunicacion: "bonus-com",
  agilidad: "bonus-agi",
  manipulacion: "bonus-man",
  discrecion: "bonus-dis",
};

/**
 * Abreviaturas y variantes que aparecen en `Clases.json` y `Origen.json` y que
 * no coinciden literalmente con la hoja. Apuntan a las claves de
 * `HABILIDADES_FICHA`.
 */
const ALIAS_FICHA: Record<string, string[]> = {
  evaluart: ["evaluaruntesoro"],
  evaluartesoro: ["evaluaruntesoro"],
  conoveneno: ["conocimientodelosvenenos"],
  plantasyvenenos: ["conocimientodeplantas", "conocimientodelosvenenos"],
  conocimientodeplantasyvenenos: ["conocimientodeplantas", "conocimientodelosvenenos"],
  movsilencioso: ["movimientosilencioso"],
  hacernudos: ["hacerdeshacernudos"],
  trampas: ["montardesmontartrampas"],
  abrircerradura: ["forzarcerraduras"],
  forzarc: ["forzarcerraduras"],
  robar: ["robarbolsas"],
  hacerv: ["hacervolteretas"],
  conocimientoplantas: ["conocimientodeplantas"],
  conocimientodelasplantas: ["conocimientodeplantas"],
};

/** Palabras que sitúan una pieza de equipo en la montura. */
const PALABRAS_MONTURA = ["caballo", "montura", "semental"];

/**
 * Palabras que sitúan una pieza de equipo en las armas. Se comprueban antes
 * que las de armadura: hay armas que mencionan un escudo ("Espada Ionica
 * (3d6 a una mano con escudo)") y siguen siendo armas.
 */
const PALABRAS_ARMA = [
  "espada",
  "arco",
  "hacha",
  "daga",
  "lanza",
  "martillo",
  "bastarda",
  "cimitarra",
  "katana",
  "shuriken",
  "cerbatana",
  "ballesta",
  "maza",
  "alabarda",
  "mandoble",
  "baston",
];

/** Palabras que sitúan una pieza de equipo en las armaduras. */
const PALABRAS_ARMADURA = [
  "cuero",
  "placa",
  "armadura",
  "escudo",
  "yelmo",
  "coraza",
  "malla",
  "protector",
  "peto",
  "paves",
  "gambeson",
  "torso",
  "anillas",
];

/** Piezas de equipo que no son armas (consumibles,grimorios...). */
const NO_ES_ARMA = ["hierbas", "libro", "pack", "plutonio", "pocion"];

/** Normaliza un nombre de habilidad para poder compararlo con la hoja. */
function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    // La hoja marca algunas habilidades con su tirada: "Persuadir (10%)".
    .replace(/\(\s*\d+\s*%\s*\)/g, "")
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Separa una bonificación en valor y nombre de habilidad.
 * Acepta "+10 Percepción", "Percepción +10" y "Equitación 100%".
 */
function partirBonificacion(texto: string): { valor: string; nombre: string } | null {
  const limpio = texto.trim();
  if (!limpio) return null;
  // La regeneración de salud mental no es una habilidad de la hoja.
  if (/regeneraci[oó]n\s+de\s+sm/i.test(limpio)) return null;

  const valorAntes = limpio.match(/^([+-]?\d+(?:[.,]\d+)?%?)\s+(.+)$/);
  if (valorAntes) return { valor: valorAntes[1], nombre: valorAntes[2].trim() };

  const valorDespues = limpio.match(/^(.+?)\s+([+-]?\d+(?:[.,]\d+)?%?)$/);
  if (valorDespues) return { valor: valorDespues[2], nombre: valorDespues[1].trim() };

  return null;
}

/** Busca la fila (o el grupo) de la hoja que corresponde a una habilidad. */
function resolverHabilidad(nombre: string): { filas: string[]; grupo: string | null } {
  const clave = normalizar(nombre);
  if (GRUPOS_FICHA[clave]) return { filas: [], grupo: GRUPOS_FICHA[clave] };
  if (HABILIDADES_FICHA[clave]) return { filas: [HABILIDADES_FICHA[clave]], grupo: null };
  const alias = ALIAS_FICHA[clave];
  if (alias) {
    const filas = alias.map((destino) => HABILIDADES_FICHA[destino]).filter(Boolean);
    if (filas.length > 0) return { filas, grupo: null };
  }
  return { filas: [], grupo: null };
}

/**
 * Combina varios valores de bonus: los numéricos se suman entre sí y los que
 * no lo son (por ejemplo "30% /45%*") se conservan tal cual.
 */
function combinarValores(valores: (string | number | undefined)[]): string {
  const simples: { valor: number; porcentaje: boolean }[] = [];
  const literales: string[] = [];

  for (const bruto of valores) {
    if (bruto === undefined || bruto === null) continue;
    const texto = String(bruto).trim();
    if (!texto) continue;
    const numero = texto.match(/^([+-]?\d+(?:[.,]\d+)?)(%?)$/);
    if (numero) {
      simples.push({
        valor: parseFloat(numero[1].replace(",", ".")),
        porcentaje: numero[2] === "%",
      });
    } else {
      literales.push(texto);
    }
  }

  const partes: string[] = [...literales];
  if (simples.length > 0) {
    const total = simples.reduce((suma, item) => suma + item.valor, 0);
    const porcentaje = simples.some((item) => item.porcentaje);
    partes.push(`${total > 0 ? "+" : ""}${total}${porcentaje ? "%" : ""}`);
  }
  return partes.join(" / ");
}

/** Suma dos bonuses de combate (clase + origen). */
function combinarBonus(
  a: string | number | undefined,
  b: string | number | undefined,
): string {
  return combinarValores([a, b]);
}

/** Divide el equipo especial en piezas: por comas y por "+" (no por "+5%"). */
function dividirEquipo(texto: string): string[] {
  return texto
    .split(",")
    .flatMap((parte) => parte.split(/\s*\+(?!\d)/))
    .map((pieza) => pieza.trim().replace(/[.\s]+$/, ""))
    .filter((pieza) => pieza.length > 0);
}

/** Reparte las piezas de equipo entre armas, armaduras, monturas y notas. */
function clasificarEquipo(piezas: string[]): {
  armas: string[];
  armaduras: string[];
  monturas: string[];
  resto: string[];
} {
  const armas: string[] = [];
  const armaduras: string[] = [];
  const monturas: string[] = [];
  const resto: string[] = [];

  for (const pieza of piezas) {
    const clave = normalizar(pieza);
    if (PALABRAS_MONTURA.some((palabra) => clave.includes(palabra))) {
      monturas.push(pieza);
    } else if (PALABRAS_ARMA.some((palabra) => clave.includes(palabra))) {
      armas.push(pieza);
    } else if (PALABRAS_ARMADURA.some((palabra) => clave.includes(palabra))) {
      armaduras.push(pieza);
    } else if (NO_ES_ARMA.some((palabra) => clave.includes(palabra))) {
      resto.push(pieza);
    } else {
      armas.push(pieza);
    }
  }

  return { armas, armaduras, monturas, resto };
}

/** Rellena una casilla "valor" (`con1-v`) y marca su casilla "marcado" (`con1-m`). */
function marcarHabilidad(payload: FichaPayload, fila: string, valor: string) {
  payload[fila] = valor;
  const marcada = fila.replace(/-v$/, "-m");
  if (marcada !== fila) payload[marcada] = true;
}

/**
 * Construye el contenido de la hoja con los datos del personaje generado.
 */
export function construirFicha(datos: DatosFicha): FichaPayload {
  const payload: FichaPayload = {};
  const notas: string[] = [];

  // --- Identidad -----------------------------------------------------------
  if (datos.raza) payload.raza = datos.raza.nombre;
  if (datos.clase) payload.clase = datos.clase.nombre;
  if (datos.nacionalidad) payload.nacionalidad = datos.nacionalidad.nombre;
  if (datos.origen) payload.origen = datos.origen.nombre;

  const rango = datos.clase?.rango || datos.raza?.rango;
  if (rango) payload.rango = rango;

  const fecha = datos.fecha ?? new Date();
  payload["fecha-d"] = String(fecha.getDate()).padStart(2, "0");
  payload["fecha-m"] = String(fecha.getMonth() + 1).padStart(2, "0");
  payload["fecha-a"] = String(fecha.getFullYear());

  // --- Características ------------------------------------------------------
  ORDEN_CARACTERISTICAS.forEach((caracteristica, indice) => {
    const valor = datos.tiradas[caracteristica];
    if (valor !== undefined && valor.trim() !== "") {
      payload[`car${indice + 1}`] = valor.trim();
    }
  });

  // --- Habilidades derivadas ------------------------------------------------
  payload["bonus-con"] = String(datos.habilidades.conocimiento);
  payload["bonus-per"] = String(datos.habilidades.percepcion);
  payload["bonus-com"] = String(datos.habilidades.comunicacion);
  payload["bonus-agi"] = String(datos.habilidades.agilidad);
  payload["bonus-man"] = String(datos.habilidades.manipulacion);
  payload["bonus-dis"] = String(datos.habilidades.discrecion);

  // --- Vitalidad: se marca la casilla del valor actual ----------------------
  const puntosVida = datos.habilidades.puntosVida;
  if (puntosVida >= 1 && puntosVida <= 30) {
    payload[`pv${String(puntosVida).padStart(2, "0")}`] = true;
  }
  const saludMental = datos.habilidades.saludMental;
  if (saludMental >= 1 && saludMental <= 99) {
    payload[`sm${String(saludMental).padStart(2, "0")}`] = true;
  }

  // --- Bonificaciones de habilidad (raza, clase y origen) -------------------
  const bonusHabilidades: string[] = [];
  // Una misma habilidad puede estar bonificada por raza, clase y origen:
  // los valores se acumulan y se suman al escribir en la hoja.
  const porFila = new Map<string, string[]>();

  const aplicarBonificacion = (nombre: string, valor: string, texto: string) => {
    const destino = resolverHabilidad(nombre);
    if (destino.filas.length > 0) {
      for (const fila of destino.filas) {
        const valores = porFila.get(fila) ?? [];
        valores.push(valor);
        porFila.set(fila, valores);
      }
    } else if (destino.grupo) {
      // Los bonus de grupo (Percepción, Agilidad...) no tienen fila propia:
      // se anotan para que el jugador los sume a las habilidades del grupo.
      notas.push(`Bonus ${nombre} ${valor}`);
    } else {
      bonusHabilidades.push(texto.trim());
    }
  };

  const variaciones = [
    ...(datos.clase?.variacion_habilidades ?? []),
    ...(datos.origen?.variacion_habilidades ?? []),
  ];
  for (const texto of variaciones) {
    const partes = partirBonificacion(texto);
    if (!partes) continue;
    aplicarBonificacion(partes.nombre, partes.valor, texto);
  }

  // La raza bonifica habilidades concretas ("Olfatear +5", "Buscar +5"...).
  if (datos.raza) {
    for (const [habilidad, bruto] of Object.entries(datos.raza.bonificaciones)) {
      const valor = String(bruto);
      aplicarBonificacion(habilidad, valor, `${habilidad} ${valor}`);
    }
  }

  for (const [fila, valores] of porFila) {
    marcarHabilidad(payload, fila, combinarValores(valores));
  }

  // --- Bonus de combate -----------------------------------------------------
  const bonusClase = datos.clase?.Bonus_combate;
  const bonusOrigen = datos.origen?.variacion_bonus_combate;
  payload["armas-bonus-0"] = combinarBonus(bonusClase?.ataque, bonusOrigen?.ataque);
  payload["armas-bonus-1"] = combinarBonus(
    bonusClase?.armas_arrojadizas,
    bonusOrigen?.armas_arrojadizas,
  );
  payload["armas-bonus-3"] = combinarBonus(bonusClase?.defensa, bonusOrigen?.defensa);
  if (bonusClase?.montado_a_caballo) {
    payload["montura-bonus-0"] = combinarBonus(bonusClase.montado_a_caballo, undefined);
  }

  // --- Cualidades de la clase ----------------------------------------------
  const cualidades = (datos.clase?.cualidades ?? "")
    .split("/")
    .map((cualidad) => cualidad.replace(/\([^)]*\)/g, "").trim())
    .filter((cualidad) => cualidad.length > 0);
  cualidades.slice(0, 6).forEach((cualidad, indice) => {
    payload[`cualidad${indice + 1}`] = cualidad;
  });

  // --- Equipo especial ------------------------------------------------------
  const piezas = dividirEquipo(datos.clase?.equipo_especial ?? "");
  const equipo = clasificarEquipo(piezas);
  equipo.armas.slice(0, 6).forEach((arma, indice) => {
    payload[`armas${indice + 1}-nombre`] = arma;
  });
  equipo.armaduras.slice(0, 3).forEach((armadura, indice) => {
    payload[`armadura${indice + 1}`] = armadura;
  });
  equipo.monturas.slice(0, 3).forEach((montura, indice) => {
    payload[`montura${indice + 1}-nombre`] = montura;
  });
  if (equipo.resto.length > 0) notas.push(`Equipo: ${equipo.resto.join(", ")}`);

  // La armadura de la raza es un modificador ("-4"), no el nombre de una pieza.
  if (datos.raza?.armadura && /^\d/.test(datos.raza.armadura.trim())) {
    notas.push(`Armadura de la raza: ${datos.raza.armadura.trim()}`);
  }

  // --- Notas ----------------------------------------------------------------
  if (datos.clase?.especial) notas.push(datos.clase.especial.trim());
  if (bonusHabilidades.length > 0) notas.push(`Habilidades: ${bonusHabilidades.join(", ")}`);
  if (notas.length > 0) payload.notas = notas.join(" · ");

  return payload;
}

/** Codifica la carga útil en base64 (UTF-8) para mandarla en la URL. */
export function codificarFicha(payload: FichaPayload): string {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binario = "";
  for (let indice = 0; indice < bytes.length; indice++) {
    binario += String.fromCharCode(bytes[indice]);
  }
  return btoa(binario);
}

/** URL de la hoja con los datos ya dentro. */
export function construirUrlFicha(payload: FichaPayload): string {
  return `${FICHA_URL}#ficha=${encodeURIComponent(codificarFicha(payload))}`;
}
