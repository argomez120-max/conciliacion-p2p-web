import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ReportesService } from '../../services/reportes.service';
import { ReporteDiario } from '../../models/reporte.model';
import { hoy } from '../../core/fechas';
import { descargarCsv } from '../../core/csv';
import { Copiar } from '../../shared/copiar';

@Component({
  selector: 'app-reporte-diario',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink, Copiar],
  templateUrl: './reporte-diario.html',
})
export class ReporteDiarioPagina implements OnInit {
  private reportes = inject(ReportesService);

  fecha = hoy();
  datos = signal<ReporteDiario | null>(null);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.reportes.diario(this.fecha).subscribe((d) => this.datos.set(d));
  }

  descargarVentas() {
    const d = this.datos();
    if (!d) return;
    descargarCsv(`ventas_${d.fecha}.csv`, d.ventas, [
      ['Order number', (v) => v.order_number],
      ['DPI', (v) => v.dpi],
      ['Nombre de comprador', (v) => v.nombre_completo],
      ['Banco origen', (v) => v.banco_origen],
      ['Numero de cuenta origen', (v) => v.cuenta_origen],
      ['Tipo', (v) => v.tipo_cuenta],
      ['Banco propio recibido', (v) => v.banco_propio],
      ['Factura en SAT', (v) => v.factura_en_sat],
      ['Quetzal', (v) => v.monto_gtq],
      ['USDT', (v) => v.monto_cripto],
      ['Tasa venta', (v) => v.tasa_venta],
      ['Tasa compra', (v) => v.tasa_compra],
      ['Monto compra', (v) => v.monto_compra],
      ['Ganancia', (v) => v.ganancia],
      ['Monto a facturar', (v) => v.monto_a_facturar],
      ['IVA', (v) => v.iva],
      ['FechaYHora', (v) => v.fecha_hora],
    ]);
  }

  descargarCompras() {
    const d = this.datos();
    if (!d) return;
    descargarCsv(`compras_${d.fecha}.csv`, d.compras, [
      ['ID transacción', (c) => c.transaction_id],
      ['Fecha y hora', (c) => c.fecha_hora],
      ['No. autorización', (c) => c.no_autorizacion],
      ['Banco origen (enviaste desde)', (c) => c.banco_origen],
      ['Banco destino', (c) => c.banco_destino],
      ['Tipo de cuenta', (c) => c.tipo_cuenta_destino],
      ['Cuenta destino', (c) => c.cuenta_destino],
      ['Beneficiario', (c) => c.beneficiario],
      ['DPI vendedor', (c) => c.vendedor_dpi],
      ['GTQ pagado', (c) => c.gtq_pagado],
      ['USDC recibido', (c) => c.usdc_recibido],
      ['Costo unitario', (c) => c.costo_unitario],
    ]);
  }
}
