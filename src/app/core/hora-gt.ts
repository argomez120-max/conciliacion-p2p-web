/** Pasa una fecha 'YYYY-MM-DD HH:mm:ss' en UTC a hora de Guatemala (UTC-6), en el mismo formato. */
export function utcAGuatemala(utc: string | null | undefined): string | null {
  if (!utc) return null;
  const d = new Date(String(utc).replace(' ', 'T') + 'Z');
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCHours(d.getUTCHours() - 6);
  return d.toISOString().slice(0, 19).replace('T', ' ');
}
