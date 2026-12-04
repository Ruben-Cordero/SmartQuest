/**
 * Aplica una función asíncrona a cada elemento con un máximo de `limit` a la vez,
 * para no saturar la API con decenas de peticiones simultáneas.
 * Nunca rechaza: cada resultado es { ok: true, value } o { ok: false, error }.
 *
 * @template T, R
 * @param {T[]} items
 * @param {number} limit
 * @param {(item: T) => Promise<R>} fn
 * @param {(index: number, result: { ok: boolean, value?: R, error?: Error }) => void} [onResult]
 *   se llama apenas termina cada elemento (para mostrar avance o resultados parciales)
 * @returns {Promise<Array<{ ok: boolean, value?: R, error?: Error }>>}
 */
export async function mapWithConcurrency(items, limit, fn, onResult) {
  const resultados = new Array(items.length);
  let siguiente = 0;

  async function trabajador() {
    while (siguiente < items.length) {
      const indice = siguiente;
      siguiente += 1;
      try {
        resultados[indice] = { ok: true, value: await fn(items[indice]) };
      } catch (error) {
        resultados[indice] = { ok: false, error };
      }
      onResult?.(indice, resultados[indice]);
    }
  }

  const cantidad = Math.max(1, Math.min(limit, items.length));
  await Promise.all(Array.from({ length: cantidad }, trabajador));
  return resultados;
}
