/** Fecha de hoy en Guatemala como 'YYYY-MM-DD'. */
export function hoy(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Mes actual 'YYYY-MM'. */
export function mesActual(): string {
  return hoy().slice(0, 7);
}

/** Primer día del mes actual. */
export function inicioDeMes(): string {
  return `${mesActual()}-01`;
}

/** Suma días a una fecha 'YYYY-MM-DD'. */
export function sumarDias(fecha: string, dias: number): string {
  const d = new Date(`${fecha}T12:00:00`);
  d.setDate(d.getDate() + dias);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
