import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportesService } from '../../services/reportes.service';
import { Poliza } from '../../models/reporte.model';
import { hoy } from '../../core/fechas';
import { descargarCsv } from '../../core/csv';

@Component({
  selector: 'app-poliza',
  imports: [DecimalPipe, FormsModule],
  templateUrl: './poliza.html',
})
export class PolizaPagina implements OnInit {
  private reportes = inject(ReportesService);

  fecha = hoy();
  datos = signal<Poliza | null>(null);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.reportes.poliza(this.fecha).subscribe((p) => this.datos.set(p));
  }

  descargar() {
    const p = this.datos();
    if (!p) return;
    descargarCsv(`${p.poliza}.csv`, p.lineas, [
      ['Póliza', () => p.poliza],
      ['Fecha', () => p.fecha],
      ['Código', (l) => l.codigo],
      ['Cuenta', (l) => l.cuenta],
      ['Concepto', (l) => l.concepto],
      ['Debe', (l) => l.debe],
      ['Haber', (l) => l.haber],
    ]);
  }
}
