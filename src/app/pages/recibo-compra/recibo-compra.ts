import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ComprasService } from '../../services/compras.service';
import { DocumentosService } from '../../services/documentos.service';
import { OrigenFondos } from '../../models/compra.model';
import { utcAGuatemala } from '../../core/hora-gt';
import { montoEnLetras } from '../../core/letras';

/**
 * Recibo de una compra: junta los datos de la compra (archivo de compras) con lo que Claude leyó del
 * comprobante bancario (quién pagó, desde qué cuenta, autorización, fecha) y pone la foto del comprobante.
 */
@Component({
  selector: 'app-recibo-compra',
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './recibo-compra.html',
})
export class ReciboCompra implements OnInit {
  private compras = inject(ComprasService);
  private documentos = inject(DocumentosService);

  transactionId = input.required<string>();
  datos = signal<OrigenFondos | null>(null);
  hoy = new Date();

  /** Lo que leyó el OCR del primer comprobante. */
  pago = computed<Record<string, any> | null>(() => this.datos()?.comprobantes.find((c) => c.campos)?.campos ?? null);
  validaciones = computed(() => this.datos()?.comprobantes.flatMap((c) => c.validaciones) ?? []);
  letras = computed(() => montoEnLetras(this.datos()?.compra.monto_envio));

  /** Quién pagó: el titular de la cuenta origen del comprobante (o tus datos de Configuración). */
  pagador = computed(() => {
    const d = this.datos();
    return this.pago()?.['titular_origen'] || d?.compra.titular_origen || d?.titular.nombre || '';
  });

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
