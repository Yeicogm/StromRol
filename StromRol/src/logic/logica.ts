import type {
  Caracteristicas,
  NombreCaracteristica,
} from "../interfaces/Caracteristicas";
import { MAPEO_CARACTERISTICAS } from "../interfaces/Caracteristicas";
import type { Raza } from "../interfaces/RazasInterface";

export function parseDados(dado: string): number {
  const match = dado.match(/(\d+)D(\d+)([+-]\d+)?/i);
  if (!match) return 0;

  const cantidad = parseInt(match[1], 10);
  const caras = parseInt(match[2], 10);
  const modificador = match[3] ? parseInt(match[3], 10) : 0;

  // Simular la tirada de dados
  let total = 0;
  for (let i = 0; i < cantidad; i++) {
    total += Math.floor(Math.random() * caras) + 1;
  }
  return total + modificador;
}

/**
 * Una variación es "fija" cuando asigna un valor absoluto sin operador '+' ni '-'.
 * Ejemplo: "PODER 5D8" del Hechicero. En ese caso el valor sustituye por
 * completo al de la raza y no admite ningún dado adicional posterior
 * (ni de la clase ni de la nacionalidad).
 */
export function esValorFijo(cambio: string): boolean {
  return !/[+-]/.test(cambio);
}

/**
 * Parsea una variación de característica al formato { atributo, cambio }.
 * Acepta "Inteligencia +1", "+1D PODER", "PODER 5D8", "-2 INTELIGENCIA", etc.
 *
 * Admite además el sufijo de valor mínimo entre paréntesis: "Tamaño-2(4)"
 * significa "resta 2, con un mínimo final de 4 puntos".
 */
function parsearVariacion(
  variacion: string,
): {
  atributo: NombreCaracteristica;
  cambio: string;
  minimo?: number;
} | null {
  let match = variacion.match(
    /^([\wÁÉÍÓÚÜÑáéíóúüñ]+)\s*([+-]?\d+D\d+|[+-]?\d+D|[+-]?\d+)(?:\((\d+)\))?$/i,
  );

  if (!match) {
    match = variacion.match(
      /^([+-]?\d+D\d+|[+-]?\d+D|[+-]?\d+)\s+([\wÁÉÍÓÚÜÑáéíóúüñ]+)(?:\((\d+)\))?$/i,
    );
    if (match) {
      const temp = match[1];
      match[1] = match[2];
      match[2] = temp;
    }
  }

  if (!match) return null;

  const atributo = match[1];
  const cambio = match[2].trim();
  const minimo = match[3] ? parseInt(match[3], 10) : undefined;

  const nombreNormalizado =
    MAPEO_CARACTERISTICAS[atributo.toUpperCase()] ||
    MAPEO_CARACTERISTICAS[atributo];
  if (!nombreNormalizado) return null;

  return { atributo: nombreNormalizado, cambio, minimo };
}

/**
 * Devuelve el conjunto de características cuyo valor queda FIJO (asignación
 * absoluta sin '+'/'-') según las variaciones indicadas.
 * Ejemplo: "PODER 5D8" -> { Poder }. Esa asignación sustituye al valor de la
 * raza; las variaciones posteriores (p.ej. la nacionalidad) se suman sobre ella.
 */
export function obtenerCaracteristicasFijas(
  variaciones?: string[],
): Set<NombreCaracteristica> {
  const fijas = new Set<NombreCaracteristica>();
  if (!variaciones || variaciones.length === 0) return fijas;

  for (const variacion of variaciones) {
    const parseada = parsearVariacion(variacion);
    if (parseada && esValorFijo(parseada.cambio)) {
      fijas.add(parseada.atributo);
    }
  }

  return fijas;
}

/**
 * Extrae los mínimos de valor final declarados con la notación "(N)".
 * Ejemplo: "Tamaño-2(4)" -> { Tamaño: 4 } (la característica no puede bajar
 * de 4 puntos una vez aplicada la resta).
 */
export function obtenerMinimosValor(
  variaciones?: string[],
): Record<string, number> {
  const minimos: Record<string, number> = {};
  if (!variaciones || variaciones.length === 0) return minimos;

  for (const variacion of variaciones) {
    const parseada = parsearVariacion(variacion);
    if (parseada && parseada.minimo !== undefined) {
      minimos[parseada.atributo] = parseada.minimo;
    }
  }

  return minimos;
}

/**
 * Convierte los mínimos de valor final "(N)" en limitaciones de tipo MIN
 * aplicables sobre el valor ya tirado.
 */
export function obtenerLimitacionesMinimo(
  variaciones?: string[],
): LimitacionCaracteristica[] {
  return Object.entries(obtenerMinimosValor(variaciones)).map(
    ([caracteristica, valor]) => ({
      caracteristica: caracteristica as NombreCaracteristica,
      tipo: "MIN",
      valor,
    }),
  );
}

export function aplicarVariaciones(
  caracteristicas: Caracteristicas,
  variaciones: string[] | undefined,
): Caracteristicas {
  if (!variaciones || variaciones.length === 0) return caracteristicas;

  const nuevasCaracteristicas = { ...caracteristicas };

  for (const variacion of variaciones) {
    // Ejemplo: "Inteligencia +1", "Destreza +1D", "PODER 5D8", "-2 INTELIGENCIA", etc.
    const parseada = parsearVariacion(variacion);
    if (!parseada) {
      continue;
    }

    const nombreNormalizado = parseada.atributo;
    const cambio = parseada.cambio;

    const actual = nuevasCaracteristicas[nombreNormalizado] || "";

    // Variación fija (sin '+' ni '-'): es una asignación, sustituye el valor
    // anterior (p.ej. "PODER 5D8" del Hechicero replaces los 2D6 de la raza).
    // Las variaciones posteriores (nacionalidad) sí se suman sobre este valor.
    if (esValorFijo(cambio)) {
      nuevasCaracteristicas[nombreNormalizado] = cambio;
      continue;
    }

    // Si ambos son expresiones de dados, combinar como suma de expresiones
    const actualDadosExp = actual.match(/^(\d+)D(\d+)([+-]\d+)?$/);
    const cambioDadosExp = cambio.match(/^([+-]?)(\d+)D(\d+)([+-]\d+)?$/);

    if (actualDadosExp && cambioDadosExp) {
      // Si el tipo de dado es igual, sumar los dados
      const dadosActual = parseInt(actualDadosExp[1], 10);
      const carasActual = parseInt(actualDadosExp[2], 10);
      const modActual = actualDadosExp[3] ? parseInt(actualDadosExp[3], 10) : 0;
      const signoCambio = cambioDadosExp[1] === "-" ? -1 : 1;
      const dadosCambio = parseInt(cambioDadosExp[2], 10) * signoCambio;
      const carasCambio = parseInt(cambioDadosExp[3], 10);
      const modCambio = cambioDadosExp[4] ? parseInt(cambioDadosExp[4], 10) : 0;
      if (carasActual === carasCambio) {
        // Sumar dados y modificadores
        const totalDados = dadosActual + dadosCambio;
        const totalMod = modActual + modCambio;
        nuevasCaracteristicas[nombreNormalizado] =
          `${totalDados}D${carasActual}${
            totalMod !== 0 ? (totalMod > 0 ? "+" : "") + totalMod : ""
          }`;
      } else {
        // Si el tipo de dado es diferente, concatenar la expresión
        const actualStr = actual.trim();
        const cambioStr = cambio.trim().replace(/^\+/, "");
        // Si ya contiene la expresión, no duplicar
        if (!actualStr.includes(cambioStr)) {
          // Un término negativo se engancha directamente (evita "2D6+-2D4")
          nuevasCaracteristicas[nombreNormalizado] = cambioStr.startsWith("-")
            ? `${actualStr}${cambioStr}`
            : `${actualStr}+${cambioStr}`;
        }
      }
      continue;
    }

    // Si el valor actual es una tirada de dados y el cambio es tipo '+1D' (sin caras)
    if (actualDadosExp && /^[+-]?\d+D$/.test(cambio)) {
      const dados = parseInt(actualDadosExp[1], 10);
      const caras = parseInt(actualDadosExp[2], 10);
      const mod = actualDadosExp[3] ? parseInt(actualDadosExp[3], 10) : 0;
      const dadosExtra = parseInt(cambio.replace("D", ""), 10);
      nuevasCaracteristicas[nombreNormalizado] = `${
        dados + dadosExtra
      }D${caras}${mod !== 0 ? (mod > 0 ? "+" : "") + mod : ""}`;
      continue;
    }

    // Si el valor actual es una tirada de dados y el cambio es tipo '+1' (modificador)
    if (actualDadosExp && /^[+-]?\d+$/.test(cambio)) {
      const dados = parseInt(actualDadosExp[1], 10);
      const caras = parseInt(actualDadosExp[2], 10);
      let mod = actualDadosExp[3] ? parseInt(actualDadosExp[3], 10) : 0;
      mod += parseInt(cambio, 10);
      nuevasCaracteristicas[nombreNormalizado] = `${dados}D${caras}${
        mod !== 0 ? (mod > 0 ? "+" : "") + mod : ""
      }`;
      continue;
    }

    // Si no es una tirada de dados, sumar normalmente
    if (/^[+-]?\d+$/.test(cambio)) {
      const valorActual = parseInt(actual || "0", 10);
      nuevasCaracteristicas[nombreNormalizado] = (
        valorActual + parseInt(cambio, 10)
      ).toString();
      continue;
    }

    // Si no se puede sumar, reemplazar
    nuevasCaracteristicas[nombreNormalizado] = cambio;
  }

  return nuevasCaracteristicas;
}

/**
 * Extrae un mapa atributo -> cambio desde un array de variaciones
 */
export function extraerCambiosMap(
  variaciones?: string[],
): Record<string, string> {
  const mapa: Record<string, string> = {};
  if (!variaciones || variaciones.length === 0) return mapa;

  for (const variacion of variaciones) {
    // Reusar la misma lógica de parseo que en aplicarVariaciones
    const parseada = parsearVariacion(variacion);
    if (!parseada) continue;

    const nombreNormalizado = parseada.atributo;
    const cambio = parseada.cambio;

    if (mapa[nombreNormalizado]) {
      // Evitar duplicados básicos y concatenar con '+' si hace falta
      const prev = mapa[nombreNormalizado];
      const cambioSinMas = cambio.replace(/^\+/, "");
      if (!prev.includes(cambioSinMas))
        mapa[nombreNormalizado] = `${prev}+${cambioSinMas}`;
    } else {
      mapa[nombreNormalizado] = cambio;
    }
  }

  return mapa;
}

/**
 * Formatea una variación para mostrarla en el desglose.
 * Si es '+1D' (sin caras) infiere las caras del valor base.
 */
function formatearVariacion(variacion: string, base: string): string {
  let fmt = variacion;
  const matchPlusD = fmt.match(/^([+-]?\d+)D$/i);
  const baseFaces = base ? (base.match(/D(\d+)/i) || [])[1] : undefined;
  if (matchPlusD && baseFaces) fmt = `${matchPlusD[1]}D${baseFaces}`;
  if (!/^[+-]/.test(fmt) && /^\d/.test(fmt)) fmt = `+${fmt}`;
  return fmt.replace(/^\+/, "");
}

/**
 * Calcula los valores finales de las características aplicando, en el mismo
 * orden que el generador: raza -> clase -> límites MIN/MAX -> nacionalidad.
 * Respeta los valores fijos (p.ej. "PODER 5D8" del Hechicero): sustituyen al
 * valor de la raza y no admiten ningún dado adicional.
 */
function calcularValoresFinales(
  raza: Raza,
  clase?: {
    variacion_caracteristicas?: string[];
    variacion_caracMINMAX?: string[];
  },
  variacionesNacionalidad?: string[],
): {
  claseSinLimites: Caracteristicas;
  claseConLimites: Caracteristicas;
  finales: Caracteristicas;
} {
  const base = (raza.caracteristicas || {}) as Caracteristicas;
  const variacionesClase = clase?.variacion_caracteristicas;
  // Características con valor fijo (p.ej. "PODER 5D8" del Hechicero): la
  // asignación sustituye al valor de la raza y no se ajusta por límites MIN.
  const fijas = obtenerCaracteristicasFijas(variacionesClase);

  const claseSinLimites = aplicarVariaciones(base, variacionesClase);
  const limitaciones = obtenerLimitacionesClase(clase);
  const claseConLimites =
    limitaciones.length > 0
      ? aplicarLimitaciones(claseSinLimites, limitaciones, fijas)
      : claseSinLimites;
  const finales =
    variacionesNacionalidad && variacionesNacionalidad.length > 0
      ? aplicarVariaciones(claseConLimites, variacionesNacionalidad)
      : claseConLimites;

  return { claseSinLimites, claseConLimites, finales };
}

/**
 * Construye un desglose por origen (raza, clase, nacionalidad) para cada característica
 */
export function construirDesgloseDados(
  raza: Raza,
  clase?: {
    variacion_caracteristicas?: string[];
    variacion_caracMINMAX?: string[];
  },
  nacionalidad?:
    | { variacion_caracteristicas?: string[] }
    | string[]
    | undefined,
): Record<string, string> {
  const base = raza.caracteristicas || {};
  const cambiosClase = extraerCambiosMap(clase?.variacion_caracteristicas);
  const nacionalVariacionesArray = Array.isArray(nacionalidad)
    ? nacionalidad
    : (nacionalidad &&
        (nacionalidad as { variacion_caracteristicas?: string[] })
          .variacion_caracteristicas) ||
      undefined;
  const cambiosNacion = extraerCambiosMap(
    nacionalVariacionesArray as string[] | undefined,
  );

  const atributos = new Set<string>([
    ...Object.keys(base),
    ...Object.keys(cambiosClase),
    ...Object.keys(cambiosNacion),
  ]);

  const resultado: Record<string, string> = {};

  // Mínimos de valor final declarados por la nacionalidad (notación "(N)")
  const minimosNacion = obtenerMinimosValor(
    nacionalVariacionesArray as string[] | undefined,
  );

  // Valores finales (raza -> clase -> límites MIN/MAX -> nacionalidad)
  const { claseSinLimites, claseConLimites, finales } = calcularValoresFinales(
    raza,
    clase,
    nacionalVariacionesArray as string[] | undefined,
  );

  for (const attr of atributos) {
    const b = (base as unknown as Record<string, string>)[attr] || "";
    const c = cambiosClase[attr] || "";
    const n = cambiosNacion[attr] || "";
    const minNacion = minimosNacion[attr];

    // ¿La clase o la nacionalidad fijan el valor de esta característica?
    const claseFija = Boolean(c) && esValorFijo(c);
    const nacionFija = Boolean(n) && esValorFijo(n);

    const partes: string[] = [];
    const sufijoMin = minNacion ? `, mín. ${minNacion}` : "";

    if (nacionFija) {
      // La nacionalidad se aplica la última: su valor absoluto prevalece.
      partes.push(`${n} (nacionalidad${sufijoMin})`);
    } else if (claseFija) {
      // Valor fijo de clase: sustituye al valor de la raza, pero la
      // nacionalidad se sigue sumando sobre él.
      partes.push(`${c} (clase)`);
      if (n)
        partes.push(`${formatearVariacion(n, b)} (nacionalidad${sufijoMin})`);
    } else {
      if (b) partes.push(`${b} (raza)`);
      if (c) partes.push(`${formatearVariacion(c, b)} (clase)`);
      if (n)
        partes.push(`${formatearVariacion(n, b)} (nacionalidad${sufijoMin})`);
    }

    if (partes.length === 0) {
      resultado[attr] = "";
    } else {
      // Unir y limpiar combinaciones como '+ -' a '- '
      let str = partes.join(" + ");
      str = str.replace(/\+\s+-/g, "- ");
      // Expresión final de la tirada
      const expresion = (finales as unknown as Record<string, string>)[attr] || "";
      if (expresion) {
        // ℹ indica que se aplicó un límite MIN de la clase
        const minAplicado =
          (claseConLimites as unknown as Record<string, string>)[attr] !==
          (claseSinLimites as unknown as Record<string, string>)[attr];
        str = `${str} (TOTAL: ${minAplicado ? `${expresion} ℹ` : expresion})`;
      }
      resultado[attr] = str;
    }
  }

  return resultado;
}

/**
 * Construye un desglose estructurado por origen para render con colores
 */
export function construirDesgloseEstructurado(
  raza: Raza,
  clase?: {
    variacion_caracteristicas?: string[];
    variacion_caracMINMAX?: string[];
  },
  nacionalidad?:
    | { variacion_caracteristicas?: string[] }
    | string[]
    | undefined,
): Record<
  string,
  { raza?: string; clase?: string; nacionalidad?: string; total?: string }
> {
  const base = raza.caracteristicas || {};
  const cambiosClase = extraerCambiosMap(clase?.variacion_caracteristicas);
  const nacionalVariacionesArray = Array.isArray(nacionalidad)
    ? nacionalidad
    : (nacionalidad &&
        (nacionalidad as { variacion_caracteristicas?: string[] })
          .variacion_caracteristicas) ||
      undefined;
  const cambiosNacion = extraerCambiosMap(
    nacionalVariacionesArray as string[] | undefined,
  );

  const atributos = new Set<string>([
    ...Object.keys(base),
    ...Object.keys(cambiosClase),
    ...Object.keys(cambiosNacion),
  ]);

  const resultado: Record<
    string,
    { raza?: string; clase?: string; nacionalidad?: string; total?: string }
  > = {};

  // Mínimos de valor final declarados por la nacionalidad (notación "(N)")
  const minimosNacion = obtenerMinimosValor(
    nacionalVariacionesArray as string[] | undefined,
  );

  // Valores finales (raza -> clase -> límites MIN/MAX -> nacionalidad)
  const { claseSinLimites, claseConLimites, finales } = calcularValoresFinales(
    raza,
    clase,
    nacionalVariacionesArray as string[] | undefined,
  );

  for (const attr of atributos) {
    const b = (base as unknown as Record<string, string>)[attr] || "";
    const c = cambiosClase[attr] || "";
    const n = cambiosNacion[attr] || "";
    const minNacion = minimosNacion[attr];

    // ¿La clase o la nacionalidad fijan el valor de esta característica?
    const claseFija = Boolean(c) && esValorFijo(c);
    const nacionFija = Boolean(n) && esValorFijo(n);

    let cFmt = "";
    let nFmt = "";

    if (nacionFija) {
      // La nacionalidad se aplica la última: su valor absoluto prevalece.
      nFmt = n;
    } else if (claseFija) {
      // Valor fijo de clase: sustituye al valor de la raza, pero la
      // nacionalidad se sigue sumando sobre él.
      cFmt = c;
      if (n) nFmt = formatearVariacion(n, b);
    } else {
      if (c) cFmt = formatearVariacion(c, b);
      if (n) nFmt = formatearVariacion(n, b);
    }

    const obj: {
      raza?: string;
      clase?: string;
      nacionalidad?: string;
      total?: string;
    } = {};
    if (b && !claseFija && !nacionFija) obj.raza = b;
    if (cFmt) obj.clase = cFmt.replace(/^\+/, "");
    if (nFmt) {
      obj.nacionalidad = minNacion
        ? `${nFmt.replace(/^\+/, "")} (mín. ${minNacion})`
        : nFmt.replace(/^\+/, "");
    }

    // Expresión final de la tirada
    const expresion = (finales as unknown as Record<string, string>)[attr] || "";
    if (expresion) {
      // ℹ indica que se aplicó un límite MIN de la clase
      const minAplicado =
        (claseConLimites as unknown as Record<string, string>)[attr] !==
        (claseSinLimites as unknown as Record<string, string>)[attr];
      obj.total = minAplicado ? `${expresion} ℹ` : expresion;
    }

    resultado[attr] = obj;
  }

  return resultado;
}

export function calcularCaracteristicasFinales(
  raza: Raza,
  clase?: {
    variacion_caracteristicas?: string[];
    variacion_caracMINMAX?: string[];
  },
): Caracteristicas {
  const base = raza.caracteristicas;
  const variaciones = clase?.variacion_caracteristicas;
  // Características con valor fijo (p.ej. "PODER 5D8" del Hechicero)
  const fijas = obtenerCaracteristicasFijas(variaciones);
  let resultado = aplicarVariaciones(base, variaciones);

  // Aplicar limitaciones si existen
  if (clase?.variacion_caracMINMAX && clase.variacion_caracMINMAX.length > 0) {
    const limitaciones = parsearLimitaciones(clase.variacion_caracMINMAX);
    resultado = aplicarLimitaciones(resultado, limitaciones, fijas);
  }

  return resultado;
}

/**
 * Interfaz para representar limitaciones de características
 */
export interface LimitacionCaracteristica {
  caracteristica: NombreCaracteristica;
  tipo: "MIN" | "MAX";
  valor: number;
  dados?: number; // Solo para MIN, especifica cuántos dados mínimo
}

/**
 * Parsea el campo variacion_caracMINMAX para extraer limitaciones
 * Ejemplo: ["MIN PODER 5D", "MAX FUERZA 19"]
 */
export function parsearLimitaciones(
  variacionMINMAX: string[],
): LimitacionCaracteristica[] {
  const limitaciones: LimitacionCaracteristica[] = [];

  for (const limitacion of variacionMINMAX) {
    // Patrón para MIN PODER 5D
    const minMatch = limitacion.match(/^MIN\s+(\w+)\s+(\d+)D$/i);
    if (minMatch) {
      const caracteristicaNormalizada =
        MAPEO_CARACTERISTICAS[minMatch[1].toUpperCase()];
      if (caracteristicaNormalizada) {
        const dados = parseInt(minMatch[2], 10);
        limitaciones.push({
          caracteristica: caracteristicaNormalizada,
          tipo: "MIN",
          valor: 0, // Se calculará dinámicamente
          dados,
        });
      }
      continue;
    }

    // Patrón para MAX FUERZA 19
    const maxMatch = limitacion.match(/^MAX\s+(\w+)\s+(\d+)$/i);
    if (maxMatch) {
      const caracteristicaNormalizada =
        MAPEO_CARACTERISTICAS[maxMatch[1].toUpperCase()];
      if (caracteristicaNormalizada) {
        const valor = parseInt(maxMatch[2], 10);
        limitaciones.push({
          caracteristica: caracteristicaNormalizada,
          tipo: "MAX",
          valor,
        });
      }
    }
  }

  return limitaciones;
}

/**
 * Aplica limitaciones mínimas y máximas a las características
 */
export function aplicarLimitaciones(
  caracteristicas: Caracteristicas,
  limitaciones: LimitacionCaracteristica[],
  /**
   * Características con valor fijo: su valor es definitivo y no se ajusta.
   */
  fijas?: Set<NombreCaracteristica>,
): Caracteristicas {
  const nuevasCaracteristicas = { ...caracteristicas };

  for (const limitacion of limitaciones) {
    // Un valor fijo (p.ej. "PODER 5D8") no se modifica por límites MIN/MAX
    if (fijas?.has(limitacion.caracteristica)) continue;

    const valorActual = nuevasCaracteristicas[limitacion.caracteristica];
    if (!valorActual) continue;

    if (limitacion.tipo === "MIN" && limitacion.dados) {
      // Para limitaciones mínimas de dados (ej: MIN PODER 5D)
      // Si la característica actual es 3D6 y el mínimo es 5D, cambiar a 5D6
      const dadoMatch = valorActual.match(/^(\d+)D(\d+)([+-]\d+)?$/);
      if (dadoMatch) {
        const dadosActuales = parseInt(dadoMatch[1], 10);
        const caras = parseInt(dadoMatch[2], 10);
        const mod = dadoMatch[3] ? dadoMatch[3] : "";

        if (dadosActuales < limitacion.dados) {
          nuevasCaracteristicas[limitacion.caracteristica] =
            `${limitacion.dados}D${caras}${mod}`;
          console.log(
            `[Aplicando límite MIN]`,
            limitacion.caracteristica,
            `${dadosActuales}D${caras}${mod} -> ${limitacion.dados}D${caras}${mod}`,
          );
        }
      }
    }
  }

  return nuevasCaracteristicas;
}

/**
 * Valida que un valor numérico esté dentro de los límites establecidos
 */
export function validarLimitesCaracteristica(
  caracteristica: NombreCaracteristica,
  valor: number,
  limitaciones: LimitacionCaracteristica[],
): { valido: boolean; mensaje?: string; valorCorregido?: number } {
  for (const limitacion of limitaciones) {
    if (limitacion.caracteristica === caracteristica) {
      if (limitacion.tipo === "MAX" && valor > limitacion.valor) {
        return {
          valido: false,
          mensaje: `El valor máximo para ${caracteristica} es ${limitacion.valor}`,
          valorCorregido: limitacion.valor,
        };
      }
      // Mínimo de valor final (notación "(N)"). Los límites MIN de dados
      // (MIN PODER 5D) se aplican sobre la fórmula, no sobre la tirada.
      if (
        limitacion.tipo === "MIN" &&
        !limitacion.dados &&
        valor < limitacion.valor
      ) {
        return {
          valido: false,
          mensaje: `El valor mínimo para ${caracteristica} es ${limitacion.valor}`,
          valorCorregido: limitacion.valor,
        };
      }
    }
  }

  return { valido: true };
}

/**
 * Obtiene las limitaciones de una clase específica
 */
export function obtenerLimitacionesClase(clase?: {
  variacion_caracMINMAX?: string[];
}): LimitacionCaracteristica[] {
  if (
    !clase?.variacion_caracMINMAX ||
    clase.variacion_caracMINMAX.length === 0
  ) {
    return [];
  }
  return parsearLimitaciones(clase.variacion_caracMINMAX);
}
