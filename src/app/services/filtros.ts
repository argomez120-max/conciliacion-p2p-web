/** Quita los filtros vacíos para no mandar "?desde=&hasta=" al backend. */
export function limpiarFiltros(filtros: Record<string, string | undefined | null>): Record<string, string> {
  const salida: Record<string, string> = {};
  for (const [k, v] of Object.entries(filtros)) if (v) salida[k] = v;
  return salida;
}
