export interface ReporteDiario {
  fecha: string;
  resumen: {
    ventas_gtq: number;
    numero_ventas: number;
    usdt_vendidos: number;
    ganancia_ventas: number;
    merma_red_gtq: number;
    utilidad_neta: number;
    ventas_sin_tasa: number;
    compras_gtq: number;
    usdc_comprados: number;
    total_a_facturar: number;
    iva: number;
  };
  ventas: {
    order_number: string;
    fecha_hora: string;
    dpi: string | null;
    nombre_completo: string | null;
    banco_origen: string | null;
    cuenta_origen: string | null;
    tipo_cuenta: string | null;
    banco_propio: string | null;
    monto_gtq: number;
    monto_cripto: number;
    tasa_venta: number;
    tasa_compra: number | null;
    monto_compra: number | null;
    ganancia: number | null;
    monto_a_facturar: number | null;
    iva: number | null;
    factura_en_sat: string;
    numero_dte: string | null;
  }[];
  compras: {
    transaction_id: string;
    fecha_hora: string;
    vendedor_dpi: string | null;
    no_autorizacion: string | null;
    banco_origen: string | null;
    banco_destino: string | null;
    tipo_cuenta_destino: string | null;
    cuenta_destino: string | null;
    beneficiario: string | null;
    gtq_pagado: number;
    usdc_recibido: number;
    costo_unitario: number;
  }[];
}

export interface Poliza {
  poliza: string;
  fecha: string;
  lineas: { codigo: string; cuenta: string; concepto: string; debe: number; haber: number }[];
  total_debe: number;
  total_haber: number;
  cuadra: boolean;
  ventas_sin_tasa: number;
}

export interface DiaIngresosEgresos {
  fecha: string;
  numero_ventas: number;
  ingresos_ventas: number;
  numero_compras: number;
  egresos_compras: number;
  flujo_neto: number;
  usdt_vendidos: number;
  usdt_comprados: number;
  costo_ventas: number;
  ganancia_bruta: number;
  merma_red: number;
  utilidad_neta: number;
  ventas_sin_tasa: number;
  saldo_usdt_cierre: number | null;
  valor_inventario: number | null;
}

export interface IngresosEgresos {
  mes: string;
  dias: DiaIngresosEgresos[];
  totales: Omit<DiaIngresosEgresos, 'fecha'>;
  por_banco: { ingresos: { banco: string; numero: number; total: number }[]; egresos: { banco: string; numero: number; total: number }[] };
}

export interface Alertas {
  operaciones_con_alerta: { order_number: string; fecha_hora: string; dpi: string | null; cliente: string | null; monto_gtq: number; alertas: string[] }[];
  documentos_con_alerta: { id: number; tipo: string; order_number: string | null; nombre_original: string; validaciones: { nivel: string; mensaje: string }[] | string }[];
}

export interface DiaGanancia {
  fecha: string;
  numero_ventas: number;
  vendido_gtq: number;
  ganancia_ventas: number;
  comisiones_red: number;
  ganancia_neta: number;
  ventas_sin_tasa: number;
  acumulado: number;
}

export interface Ganancias {
  desde: string;
  hasta: string;
  dias: DiaGanancia[];
  totales: {
    numero_ventas: number;
    vendido_gtq: number;
    ganancia_ventas: number;
    comisiones_red: number;
    ganancia_neta: number;
    ventas_sin_tasa: number;
    promedio_por_dia: number;
    mejor_dia: DiaGanancia | null;
  };
}

/** USDC comprados − USDT vendidos desde la fecha de control. */
export interface PorAplicar {
  desde: string | null;
  hasta: string | null;
  compras_usdc: number;
  ventas_usdt: number;
  usdt: number;
}
