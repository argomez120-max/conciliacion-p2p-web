import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ComprasService } from '../../services/compras.service';
import { DocumentosService } from '../../services/documentos.service';
import { OrigenFondos } from '../../models/compra.model';
import { utcAGuatemala } from '../../core/hora-gt';

/**
 * Formato de declaración de origen de fondos de una compra, listo para imprimir o guardar en PDF.
 * Toma tus datos de Configuración y los de la compra y su comprobante.
 */
@Component({
  selector: 'app-origen-fondos',
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './origen-fondos.html',
})
export class OrigenFondosPagina implements OnInit {
  private compras = inject(ComprasService);
  private documentos = inject(DocumentosService);

  transactionId = input.required<string>();
  datos = signal<OrigenFondos | null>(null);
  hoy = new Date();

  /** Lo que falta en Configuración para que el formato quede completo. */
  faltan = computed(() => {
    const t = this.datos()?.titular;
    if (!t) return [];
    const f: string[] = [];
    if (!t.nombre) f.push('tu nombre');
    if (!t.dpi) f.push('tu DPI');
    return f;
  });

  /** El primer comprobante leído (para la fecha y la referencia del pago). */
  pago = computed(() => this.datos()?.comprobantes.find((c) => c.campos)?.campos ?? null);

  /** Quién pagó: tu nombre de Configuración o el titular de la cuenta origen del comprobante. */
  pagador = computed(() => this.datos()?.titular.nombre || this.datos()?.compra.titular_origen || this.pago()?.['titular_origen'] || '');
  /** La autorización del banco: es la confirmación digital de la transferencia. */
  autorizacion = computed(() => this.datos()?.compra.no_autorizacion || this.pago()?.['numero_comprobante'] || '');

  /** Cuándo el vendedor confirmó de recibido en la plataforma (hora Guatemala). */
  confirmado = computed(() => utcAGuatemala(this.datos()?.compra.actualizado_utc));

  ngOnInit() {
    this.compras.origenFondos(this.transactionId()).subscribe((d) => this.datos.set(d));
  }

  urlArchivo(id: number) {
    return this.documentos.urlArchivo(id);
  }

  imprimir() {
    window.print();
  }
}
