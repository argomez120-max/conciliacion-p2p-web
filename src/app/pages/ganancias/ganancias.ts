import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ReportesService } from '../../services/reportes.service';
import { Ganancias } from '../../models/reporte.model';
import { hoy, inicioDeMes, sumarDias } from '../../core/fechas';
import { descargarCsv } from '../../core/csv';

/** Gráfica de ganancias por día (barras) y acumulado (línea). */
@Component({
  selector: 'app-ganancias',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink],
  templateUrl: './ganancias.html',
})
export class GananciasPagina implements OnInit {
  private reportes = inject(ReportesService);

  desde = sumarDias(hoy(), -29);
  hasta = hoy();
  datos = signal<Ganancias | null>(null);

  ngOnInit() {
    this.cargar();
  }

  rango(tipo: 'mes' | '30' | '90') {
    this.hasta = hoy();
    this.desde = tipo === 'mes' ? inicioDeMes() : sumarDias(hoy(), tipo === '30' ? -29 : -89);
    this.cargar();
  }

  cargar() {
    this.reportes.ganancias(this.desde, this.hasta).subscribe((d) => this.datos.set(d));
  }

  get diasConVentas() {
    return (this.datos()?.dias ?? []).filter((d) => d.numero_ventas).slice().reverse();
  }

  descargar() {
    const d = this.datos();
    if (!d) return;
    descargarCsv(`ganancias_${d.desde}_${d.hasta}.csv`, d.dias, [
      ['Fecha', (x) => x.fecha],
      ['# ventas', (x) => x.numero_ventas],
      ['Vendido Q', (x) => x.vendido_gtq],
      ['Ventas sin tasa', (x) => x.ventas_sin_tasa],
      ['Ganancia Q', (x) => x.ganancia_neta],
      ['Acumulado Q', (x) => x.acumulado],
    ]);
  }

  // ------------------------------------------------------------------ gráfica (SVG, sin librerías)
  readonly ancho = 900;
  readonly alto = 280;
  readonly margen = { izq: 64, der: 64, arriba: 16, abajo: 30 };

  grafica = computed(() => {
    const d = this.datos();
    if (!d || !d.dias.length) return null;
    const dias = d.dias;
    const w = this.ancho - this.margen.izq - this.margen.der;
    const h = this.alto - this.margen.arriba - this.margen.abajo;

    // Eje izquierdo: ganancia del día (puede ser negativa)
    const maxDia = Math.max(...dias.map((x) => x.ganancia_neta), 1);
    const minDia = Math.min(...dias.map((x) => x.ganancia_neta), 0);
    const yDia = (v: number) => this.margen.arriba + ((maxDia - v) / (maxDia - minDia)) * h;

    // Eje derecho: acumulado
    const maxAc = Math.max(...dias.map((x) => x.acumulado), 1);
    const minAc = Math.min(...dias.map((x) => x.acumulado), 0);
    const yAc = (v: number) => this.margen.arriba + ((maxAc - v) / (maxAc - minAc)) * h;

    const paso = w / dias.length;
    const barra = Math.max(Math.min(paso * 0.7, 28), 2);
    const cero = yDia(0);

    const barras = dias.map((x, i) => {
      const cx = this.margen.izq + paso * i + paso / 2;
      const y = yDia(x.ganancia_neta);
      return {
        x: cx - barra / 2, ancho: barra, y: Math.min(y, cero), alto: Math.max(Math.abs(cero - y), x.ganancia_neta ? 1 : 0),
        positiva: x.ganancia_neta >= 0, fecha: x.fecha, valor: x.ganancia_neta, ventas: x.numero_ventas, cx,
      };
    });
    return {
      barras,
      cero,
      linea: dias.map((x, i) => `${barras[i].cx},${yAc(x.acumulado)}`).join(' '),
      guiasDia: [maxDia, (maxDia + minDia) / 2, minDia].map((v) => ({ y: yDia(v), texto: v })),
      guiasAc: [maxAc, minAc].map((v) => ({ y: yAc(v), texto: v })),
      etiquetas: barras.filter((_, i) => i === 0 || i === barras.length - 1 || i % Math.ceil(barras.length / 8) === 0),
    };
  });
}
