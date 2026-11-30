import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ImportacionesService } from '../../services/importaciones.service';
import { AvisosService } from '../../core/avisos.service';
import { Lote, ResultadoImportacion } from '../../models/importacion.model';

type Tipo = 'ventas' | 'compras';

@Component({
  selector: 'app-cargar-excel',
  imports: [DatePipe, RouterLink],
  templateUrl: './cargar-excel.html',
})
export class CargarExcel implements OnInit {
  private importaciones = inject(ImportacionesService);
  private avisos = inject(AvisosService);

  readonly tipos: Tipo[] = ['ventas', 'compras'];
  subiendo = signal<Tipo | null>(null);
  resultado = signal<Record<Tipo, ResultadoImportacion | null>>({ ventas: null, compras: null });
  historial = signal<Lote[]>([]);

  ngOnInit() {
    this.cargarHistorial();
  }

  elegir(tipo: Tipo, evento: Event) {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = ''; // permite volver a elegir el mismo archivo
    if (archivo) this.subir(tipo, archivo);
  }

  soltar(tipo: Tipo, evento: DragEvent) {
    evento.preventDefault();
    const archivo = evento.dataTransfer?.files?.[0];
    if (archivo) this.subir(tipo, archivo);
  }

  private subir(tipo: Tipo, archivo: File) {
    const permitido = tipo === 'compras' ? /\.(xlsx|csv)$/i : /\.xlsx$/i;
    if (!permitido.test(archivo.name)) {
      this.avisos.error(tipo === 'compras' ? 'Compras: sube el .xlsx o el .csv' : 'Ventas: sube el .xlsx de Binance');
      return;
    }
    this.subiendo.set(tipo);
    const peticion: Observable<ResultadoImportacion> =
      tipo === 'ventas' ? this.importaciones.subirVentas(archivo) : this.importaciones.subirCompras(archivo);

    peticion.subscribe({
      next: (r) => {
        this.resultado.update((actual) => ({ ...actual, [tipo]: r }));
        this.subiendo.set(null);
        this.avisos.ok(`${tipo === 'ventas' ? 'Ventas' : 'Compras'}: ${r.insertadas} nuevas, ${r.actualizadas} actualizadas.`);
        this.cargarHistorial();
      },
      error: () => this.subiendo.set(null),
    });
  }

  private cargarHistorial() {
    this.importaciones.historial(10).subscribe((l) => this.historial.set(l));
  }
}
