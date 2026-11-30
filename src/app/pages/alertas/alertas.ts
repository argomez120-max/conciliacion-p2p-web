import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ReportesService } from '../../services/reportes.service';
import { Alertas } from '../../models/reporte.model';
import { hoy, inicioDeMes } from '../../core/fechas';
import { Copiar } from '../../shared/copiar';

/** Qué hacer con cada alerta, para que la pantalla diga el siguiente paso. */
const QUE_HACER: { contiene: string; accion: string }[] = [
  { contiene: 'Sin cliente', accion: 'Sube la foto del DPI con el nombre orden_dpi_F.jpg' },
  { contiene: 'Falta foto del DPI', accion: 'Sube la foto del DPI (frente)' },
  { contiene: 'Falta comprobante', accion: 'Sube la foto del depósito con el nombre orden_dpi_D.jpg' },
  { contiene: 'vencido', accion: 'Pide al cliente su DPI renovado' },
  { contiene: 'riesgo ALTO', accion: 'Revisa el expediente y documenta el origen de fondos' },
  { contiene: 'fraccionamiento', accion: 'Revisa si el cliente está dividiendo una operación grande' },
  { contiene: 'umbral', accion: 'Revisa con tu oficial de cumplimiento' },
  { contiene: 'pérdida', accion: 'Revisa la tasa de compra que escribiste en la venta' },
  { contiene: 'tasa de compra', accion: 'Escribe la tasa de compra en Ventas' },
];

@Component({
  selector: 'app-alertas',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink, Copiar],
  templateUrl: './alertas.html',
})
export class AlertasPagina implements OnInit {
  private reportes = inject(ReportesService);

  desde = hoy();
  hasta = hoy();
  datos = signal<Alertas | null>(null);
  cargando = signal(false);

  ngOnInit() {
    this.buscar();
  }

  verMes() {
    this.desde = inicioDeMes();
    this.hasta = hoy();
    this.buscar();
  }

  buscar() {
    this.cargando.set(true);
    this.reportes.alertas(this.desde, this.hasta).subscribe({
      next: (a) => { this.datos.set(a); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
  }

  queHacer(alerta: string) {
    return QUE_HACER.find((q) => alerta.includes(q.contiene))?.accion ?? '';
  }

  /** Mensajes de alerta de un documento (la API puede mandarlos como texto JSON). */
  alertasDocumento(v: { nivel: string; mensaje: string }[] | string) {
    const lista = typeof v === 'string' ? (JSON.parse(v) as { nivel: string; mensaje: string }[]) : v;
    return (lista || []).filter((x) => x.nivel === 'ALERTA');
  }
}
