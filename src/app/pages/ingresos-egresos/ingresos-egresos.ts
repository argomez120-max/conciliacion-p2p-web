import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportesService } from '../../services/reportes.service';
import { IngresosEgresos } from '../../models/reporte.model';
import { mesActual } from '../../core/fechas';
import { descargarCsv } from '../../core/csv';

@Component({
  selector: 'app-ingresos-egresos',
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './ingresos-egresos.html',
})
export class IngresosEgresosPagina implements OnInit {
  private reportes = inject(ReportesService);

  mes = mesActual();
  soloDiasConMovimiento = true;
  datos = signal<IngresosEgresos | null>(null);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.reportes.ingresosEgresos(this.mes).subscribe((d) => this.datos.set(d));
  }

  get dias() {
    const d = this.datos();
    if (!d) return [];
    return this.soloDiasConMovimiento ? d.dias.filter((x) => x.numero_ventas || x.numero_compras) : d.dias;
  }

  descargar() {
    const d = this.datos();
    if (!d) return;
    descargarCsv(`ingresos_egresos_${d.mes}.csv`, d.dias, [
      ['Fecha', (x) => x.fecha],
      ['# ventas', (x) => x.numero_ventas],
      ['Ingresos ventas Q', (x) => x.ingresos_ventas],
      ['# compras', (x) => x.numero_compras],
      ['Egresos compras Q', (x) => x.egresos_compras],
      ['Flujo neto Q', (x) => x.flujo_neto],
      ['USDT vendidos', (x) => x.usdt_vendidos],
      ['USDT comprados', (x) => x.usdt_comprados],
      ['Costo de ventas Q', (x) => x.costo_ventas],
      ['Ganancia bruta Q', (x) => x.ganancia_bruta],
      ['Utilidad neta Q', (x) => x.utilidad_neta],
    ]);
  }
}
