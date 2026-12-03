import type { Clase } from "../interfaces/ClasesInterface";
import type { Origen } from "../interfaces/Origen";
import type { Raza } from "../interfaces/RazasInterface";
import BonificacionesTotales from "./BonificacionesTotales";

export type HabilidadesResultado = {
  bonusCC: string;
  bonusAA: string;
  conocimiento: number;
  percepcion: number;
  comunicacion: number;
  agilidad: number;
  manipulacion: number;
  discrecion: number;
  saludMental: number;
  puntosVida: number;
};

type Props = {
  resultado: HabilidadesResultado;
  origen: Origen | null;
  clase: Clase | null;
  raza: Raza | null;
};

type BonusCombateValor = string | number | undefined;

type Renglon = { etiqueta: string; valor: string };

function sumarBonus(a: BonusCombateValor, b: BonusCombateValor): string {
  const numA =
    typeof a === "string" ? parseInt(a) : typeof a === "number" ? a : 0;
  const numB =
    typeof b === "string" ? parseInt(b) : typeof b === "number" ? b : 0;
  const total = numA + numB;
  if (
    (typeof a === "string" && a.includes("%")) ||
    (typeof b === "string" && b.includes("%"))
  ) {
    return `${total > 0 ? "+" : ""}${total}%`;
  }
  return `${total > 0 ? "+" : ""}${total}`;
}

/** "Cuerpo a cuerpo: +1" → { etiqueta: "Cuerpo a cuerpo", valor: "+1" } */
function partirBonus(texto: string): Renglon {
  const corte = texto.indexOf(":");
  if (corte === -1) return { etiqueta: texto.trim(), valor: "" };
  return {
    etiqueta: texto.slice(0, corte).trim(),
    valor: texto.slice(corte + 1).trim(),
  };
}

/** Renglones de cuaderno: etiqueta impresa, línea de puntos y cifra a mano. */
function Renglones({ filas }: { filas: Renglon[] }) {
  return (
    <ul className="ficha-renglones">
      {filas.map(({ etiqueta, valor }) => (
        <li key={etiqueta} className="ficha-renglon">
          <span className="ficha-renglon-etiqueta">{etiqueta}</span>
          <span className="ficha-renglon-lider" aria-hidden></span>
          <span className="ficha-renglon-valor">{valor}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ResultadoHabilidades({
  resultado,
  origen,
  clase,
  raza,
}: Props) {
  const derivadas: Renglon[] = [
    { etiqueta: "Conocimiento", valor: String(resultado.conocimiento) },
    { etiqueta: "Percepción", valor: String(resultado.percepcion) },
    { etiqueta: "Comunicación", valor: String(resultado.comunicacion) },
    { etiqueta: "Agilidad", valor: String(resultado.agilidad) },
    { etiqueta: "Manipulación", valor: String(resultado.manipulacion) },
    { etiqueta: "Discreción", valor: String(resultado.discrecion) },
  ];

  const bonusFuerza: Renglon[] = [
    partirBonus(resultado.bonusCC),
    partirBonus(resultado.bonusAA),
  ];

  const bonusCombate: Renglon[] = (() => {
    if (!origen) return [];
    const bonusClase = clase?.Bonus_combate || {};
    const bonusOrigen = origen.variacion_bonus_combate || {};
    return [
      {
        etiqueta: "Ataque",
        valor: sumarBonus(
          bonusClase && "ataque" in bonusClase
            ? (bonusClase.ataque as BonusCombateValor)
            : undefined,
          bonusOrigen && "ataque" in bonusOrigen
            ? (bonusOrigen.ataque as BonusCombateValor)
            : undefined,
        ),
      },
      {
        etiqueta: "Defensa",
        valor: sumarBonus(
          bonusClase && "defensa" in bonusClase
            ? (bonusClase.defensa as BonusCombateValor)
            : undefined,
          bonusOrigen && "defensa" in bonusOrigen
            ? (bonusOrigen.defensa as BonusCombateValor)
            : undefined,
        ),
      },
      {
        etiqueta: "Armas arrojadizas",
        valor: sumarBonus(
          bonusClase && "armas_arrojadizas" in bonusClase
            ? (bonusClase.armas_arrojadizas as BonusCombateValor)
            : undefined,
          bonusOrigen && "armas_arrojadizas" in bonusOrigen
            ? (bonusOrigen.armas_arrojadizas as BonusCombateValor)
            : undefined,
        ),
      },
    ];
  })();

  const ataqueNumerico = parseInt(bonusCombate[0]?.valor ?? "", 10);
  const mostrarNotaAtaqueRaza =
    !Number.isNaN(ataqueNumerico) && ataqueNumerico <= 10;

  return (
    <>
      <section className="ficha-hoja">
        <h3 className="ficha-hoja-titulo">Resultados de habilidades</h3>

        <div className="ficha-cifras">
          <div className="ficha-cifra">
            <span className="ficha-cifra-etiqueta">Puntos de vida</span>
            <span className="ficha-cifra-valor">{resultado.puntosVida}</span>
          </div>
          <div className="ficha-cifra">
            <span className="ficha-cifra-etiqueta">Salud mental</span>
            <span className="ficha-cifra-valor">{resultado.saludMental}</span>
          </div>
        </div>

        <div className="ficha-hoja-grupo">
          <h4 className="ficha-hoja-grupo-titulo">Habilidades derivadas</h4>
          <Renglones filas={derivadas} />
        </div>

        <div className="ficha-hoja-grupo">
          <h4 className="ficha-hoja-grupo-titulo">Bonus de fuerza</h4>
          <Renglones filas={bonusFuerza} />
        </div>
      </section>

      {bonusCombate.length > 0 && (
        <section className="ficha-hoja">
          <h3 className="ficha-hoja-titulo">Bonus de combate</h3>
          <Renglones filas={bonusCombate} />
          {mostrarNotaAtaqueRaza && (
            <p className="raza-bonus-hint">
              El bonus de combate se indican en la zona de Raza.
            </p>
          )}
        </section>
      )}

      <BonificacionesTotales raza={raza} clase={clase} origen={origen} />
    </>
  );
}
