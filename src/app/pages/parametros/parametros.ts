import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ParametrosService } from '../../services/parametros.service';
import { AvisosService } from '../../core/avisos.service';
import { Parametro } from '../../models/parametro.model';


/** Explicación en palabras simples de cada parámetro y en qué grupo va. */
const AYUDA: Record<string, { grupo: string; titulo: string; ayuda: string; opciones?: string[]; fecha?: boolean }> = {
  KARDEX_DESDE: { grupo: 'Inicio de control', titulo: 'Llevar control desde', ayuda: 'Desde este día se revisan alertas y se piden facturas. Lo anterior se ignora.', fecha: true },
  TIPO_CAMBIO_USD: { grupo: 'Alertas', titulo: 'Tipo de cambio (Q por US$)', ayuda: 'Solo para pasar montos a dólares en las alertas.' },
  UMBRAL_OPERACION_USD: { grupo: 'Alertas', titulo: 'Alerta por operación (US$)', ayuda: 'Avisa si una sola venta pasa de este monto.' },
  UMBRAL_MENSUAL_USD: { grupo: 'Alertas', titulo: 'Alerta acumulado del mes (US$)', ayuda: 'Avisa si un cliente pasa de este monto en el mes.' },
  MAX_OPS_DIA_CLIENTE: { grupo: 'Alertas', titulo: 'Máximo de operaciones por día', ayuda: 'Más de esto con el mismo cliente = posible fraccionamiento.' },
  BASE_FACTURA: { grupo: 'Facturación', titulo: 'Qué se factura', ayuda: 'TOTAL = monto completo de la venta. GANANCIA = solo el diferencial. Confírmalo con tu contador.', opciones: ['TOTAL', 'GANANCIA'] },
  TITULAR_NOMBRE: { grupo: 'Tus datos (origen de fondos)', titulo: 'Tu nombre completo', ayuda: 'Como aparece en tu DPI.' },
  TITULAR_DPI: { grupo: 'Tus datos (origen de fondos)', titulo: 'Tu DPI', ayuda: '13 dígitos.' },
  TITULAR_NIT: { grupo: 'Tus datos (origen de fondos)', titulo: 'Tu NIT', ayuda: '' },
  TITULAR_NOMBRE_COMERCIAL: { grupo: 'Tus datos (origen de fondos)', titulo: 'Nombre comercial', ayuda: 'Opcional.' },
  TITULAR_DIRECCION: { grupo: 'Tus datos (origen de fondos)', titulo: 'Dirección', ayuda: '' },
  TITULAR_ACTIVIDAD: { grupo: 'Tus datos (origen de fondos)', titulo: 'Actividad económica', ayuda: '' },
  ORIGEN_FONDOS: { grupo: 'Tus datos (origen de fondos)', titulo: 'Origen de los fondos', ayuda: 'De dónde sale el dinero con el que compras. Sale en cada formato.' },
  CONCEPTO_FACTURA: { grupo: 'Facturación', titulo: 'Concepto de la factura', ayuda: 'Lo que va en la descripción. Escribe {orden} donde quieras el número de orden.' },
  REGIMEN_FISCAL: { grupo: 'Facturación', titulo: 'Régimen fiscal', ayuda: 'PEQUENO_CONTRIBUYENTE = la factura va sin IVA desglosado (pagas 5% aparte). GENERAL = IVA 12%.', opciones: ['PEQUENO_CONTRIBUYENTE', 'GENERAL'] },
  TASA_IVA: { grupo: 'Facturación', titulo: 'Tasa de IVA', ayuda: '0.12 = 12% régimen general.' },
  FACTURA_INCLUYE_IVA: { grupo: 'Facturación', titulo: '¿El monto ya incluye IVA?', ayuda: 'SI = el IVA se saca del monto. NO = se suma encima.', opciones: ['SI', 'NO'] },
  ZONA_HORARIA: { grupo: 'Sistema', titulo: 'Zona horaria', ayuda: 'No se cambia.' },
};

@Component({
  selector: 'app-parametros',
  imports: [FormsModule],
  templateUrl: './parametros.html',
})
export class Parametros implements OnInit {
  private parametros = inject(ParametrosService);
  private avisos = inject(AvisosService);

  readonly grupos = ['Inicio de control', 'Tus datos (origen de fondos)', 'Alertas', 'Facturación'];
  lista = signal<Parametro[]>([]);
  valores: Record<string, string> = {};

  ngOnInit() {
    this.parametros.listar().subscribe((l) => this.llenar(l));
  }

  delGrupo(grupo: string) {
    const orden = Object.keys(AYUDA);
    return this.lista()
      .filter((p) => AYUDA[p.clave]?.grupo === grupo)
      .sort((a, b) => orden.indexOf(a.clave) - orden.indexOf(b.clave));
  }

  info(clave: string) {
    return AYUDA[clave] ?? { grupo: '', titulo: clave, ayuda: '' };
  }

  /** Los datos de texto (nombre, dirección…) van alineados a la izquierda; los números a la derecha. */
  esTexto(clave: string) {
    return clave.startsWith('TITULAR_') || clave === 'ORIGEN_FONDOS' || clave === 'CONCEPTO_FACTURA';
  }

  cambio(p: Parametro) {
    return (this.valores[p.clave] ?? '') !== (p.valor ?? '');
  }

  guardar(p: Parametro) {
    this.parametros.guardar(p.clave, this.valores[p.clave]).subscribe((l) => {
      this.llenar(l);
      this.avisos.ok(`${this.info(p.clave).titulo} guardado.`);
    });
  }

  private llenar(l: Parametro[]) {
    this.lista.set(l);
    this.valores = Object.fromEntries(l.map((p) => [p.clave, p.valor]));
  }
}
