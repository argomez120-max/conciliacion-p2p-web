// Montos en letras, como en un recibo: 1612.01 → "UN MIL SEISCIENTOS DOCE QUETZALES CON 01/100"

const UNIDADES = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ', 'ONCE', 'DOCE', 'TRECE',
  'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE', 'VEINTE', 'VEINTIÚN', 'VEINTIDÓS', 'VEINTITRÉS',
  'VEINTICUATRO', 'VEINTICINCO', 'VEINTISÉIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE'];
const DECENAS = ['', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
const CENTENAS = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

function menorDeMil(n: number): string {
  if (n === 100) return 'CIEN';
  const c = Math.floor(n / 100);
  const r = n % 100;
  let txt = CENTENAS[c];
  if (r) {
    const dec = r < 30 ? UNIDADES[r] : DECENAS[Math.floor(r / 10)] + (r % 10 ? ' Y ' + UNIDADES[r % 10] : '');
    txt = (txt ? txt + ' ' : '') + dec;
  }
  return txt;
}

function entero(n: number): string {
  if (n === 0) return 'CERO';
  const millones = Math.floor(n / 1_000_000);
  const miles = Math.floor((n % 1_000_000) / 1000);
  const resto = n % 1000;
  const partes: string[] = [];
  if (millones) partes.push(millones === 1 ? 'UN MILLÓN' : `${entero(millones)} MILLONES`);
  if (miles) partes.push(miles === 1 ? 'UN MIL' : `${menorDeMil(miles)} MIL`);
  if (resto) partes.push(menorDeMil(resto));
  return partes.join(' ');
}

export function montoEnLetras(monto: number | null | undefined, moneda = 'QUETZALES'): string {
  const n = Math.round(Number(monto || 0) * 100);
  const q = Math.floor(n / 100);
  const cent = String(n % 100).padStart(2, '0');
  return `${entero(q)} ${q === 1 ? moneda.replace(/ES$/, '') : moneda} CON ${cent}/100`;
}
