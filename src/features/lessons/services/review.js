// Dueño: Liam (T36). Lógica pura del repaso final (sin React, se puede probar sola).
// Busca qué términos del glosario aparecen escritos en el texto de las lecciones de
// una unidad: esas son las "palabras clave" del repaso.

// Letras que cuentan como parte de una palabra (inglés y tildes del español).
const LETRA = 'A-Za-zÀ-ÖØ-öø-ÿ';

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Formas de un término que se buscan en el texto. Admite palabras como
 * "Go / Went", "Went (go)" o "Bought, buy": quita lo que está entre paréntesis y
 * separa por "/", "," o ";".
 * @param {string} palabra
 * @returns {string[]}
 */
export function formasDelTermino(palabra) {
  if (typeof palabra !== 'string') return [];
  return palabra
    .replace(/\([^)]*\)/g, ' ')
    .split(/[/,;]/)
    .map((forma) => forma.trim().replace(/\s+/g, ' '))
    .filter((forma) => forma.length > 0);
}

/**
 * true si alguna forma del término aparece en el texto como palabra completa
 * ("will" no coincide con "willing"), sin distinguir mayúsculas. Acepta también el
 * plural con -s o -es ("Habit" encuentra "Habits").
 */
export function contieneTermino(texto, palabra) {
  if (typeof texto !== 'string' || !texto) return false;
  return formasDelTermino(palabra).some((forma) => {
    const patron = new RegExp(
      `(^|[^${LETRA}])${escaparRegex(forma)}(?:e?s)?(?=$|[^${LETRA}])`,
      'i',
    );
    return patron.test(texto);
  });
}

function textoDeLeccion(leccion) {
  return [leccion?.titulo, leccion?.definicion, leccion?.ejemplo]
    .filter((parte) => typeof parte === 'string')
    .join('\n');
}

/**
 * Palabras clave de una unidad: términos del glosario que aparecen en el título, la
 * teoría o los ejemplos de alguna de sus lecciones. Sin repetidos y en orden alfabético.
 *
 * @param {Array<{ titulo?: string, definicion?: string, ejemplo?: string }>} lecciones
 * @param {Array<{ id?: any, palabra?: string }>} terminos glosario completo
 * @returns {Array<object>} los términos encontrados (mismos objetos del glosario)
 */
export function palabrasClaveDeUnidad(lecciones, terminos) {
  const texto = (Array.isArray(lecciones) ? lecciones : []).map(textoDeLeccion).join('\n');
  const vistos = new Set();

  return (Array.isArray(terminos) ? terminos : [])
    .filter((termino) => {
      const clave = String(termino?.id ?? termino?.palabra ?? '').toLowerCase();
      if (!clave || vistos.has(clave)) return false;
      if (!contieneTermino(texto, termino?.palabra)) return false;
      vistos.add(clave);
      return true;
    })
    .sort((a, b) => String(a.palabra).localeCompare(String(b.palabra), 'en'));
}
