import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ReportesService } from '../../services/reportes.service';
import { FacturasService } from '../../services/facturas.service';
import { ImportacionesService } from '../../services/importaciones.service';
import { DocumentosService } from '../../services/documentos.service';
import { PorAplicar, ReporteDiario } from '../../models/reporte.model';
import { hoy } from '../../core/fechas';

interface Paso {
  numero: number;
  titulo: string;
  detalle: string;
  ruta: string;
  boton: string;
  listo: boolean;
}

@Component({
  selector: 'app-inicio',
  imports: [DecimalPipe, FormsModule, RouterLink],
  templateUrl: './inicio.html',
})
export class Inicio implements OnInit {
  private reportes = inject(ReportesService);
  private facturas = inject(FacturasService);
  private importaciones = inject(ImportacionesService);
  private documentos = inject(DocumentosService);

  fecha = hoy();
  cargando = signal(true);
  resumen = signal<ReporteDiario['resumen'] | null>(null);
  porAplicar = signal<PorAplicar | null>(null);
  pasos = signal<Paso[]>([]);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    forkJoin({
      diario: this.reportes.diario(this.fecha),
      alertas: this.reportes.alertas(this.fecha, this.fecha),
      pendientes: this.facturas.pendientes(this.fecha),
      lotes: this.importaciones.historial(50),
      documentos: this.documentos.listar({}),
      porAplicar: this.reportes.porAplicar(this.fecha),
    }).subscribe({
      next: ({ diario, alertas, pendientes, lotes, documentos, porAplicar }) => {
        this.resumen.set(diario.resumen);
        this.porAplicar.set(porAplicar);
        const lotesHoy = lotes.filter((l) => l.creado_en.startsWith(hoy()));
        const subioVentas = lotesHoy.some((l) => l.tipo === 'VENTAS');
        const subioCompras = lotesHoy.some((l) => l.tipo === 'COMPRAS');
        const fotosHoy = documentos.filter((d) => d.creado_en.startsWith(hoy())).length;
        const numAlertas = alertas.operaciones_con_alerta.length;

        this.pasos.set([
          {
            numero: 1, titulo: 'Subir los Excel', ruta: '/cargar-excel', boton: 'Subir Excel',
            detalle: subioVentas && subioCompras ? 'Ventas y compras subidas hoy.'
              : `Falta: ${[!subioVentas && 'ventas (Binance)', !subioCompras && 'compras'].filter(Boolean).join(' y ')}.`,
            listo: subioVentas && subioCompras,
          },
          {
            numero: 2, titulo: 'Subir fotos de DPI y depósitos', ruta: '/documentos', boton: 'Subir fotos',
            detalle: fotosHoy ? `${fotosHoy} foto(s) subidas hoy.` : 'Todavía no has subido fotos hoy.',
            listo: fotosHoy > 0,
          },
          {
            numero: 3, titulo: 'Revisar alertas', ruta: '/alertas', boton: 'Ver alertas',
            detalle: numAlertas ? `${numAlertas} venta(s) con algo pendiente.` : 'Sin alertas en este día.',
            listo: numAlertas === 0,
          },
          {
            numero: 4, titulo: 'Facturar en el SAT', ruta: '/facturas', boton: 'Facturar',
            detalle: pendientes.length ? `${pendientes.length} venta(s) por facturar.` : 'Todo facturado.',
            listo: pendientes.length === 0,
          },
        ]);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
