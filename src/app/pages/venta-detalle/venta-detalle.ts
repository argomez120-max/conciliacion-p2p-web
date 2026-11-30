import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { VentasService } from '../../services/ventas.service';
import { DocumentosService } from '../../services/documentos.service';
import { AvisosService } from '../../core/avisos.service';
import { DatosKyc, Venta } from '../../models/venta.model';
import { Copiar } from '../../shared/copiar';

@Component({
  selector: 'app-venta-detalle',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink, Copiar],
  templateUrl: './venta-detalle.html',
})
export class VentaDetalle implements OnInit {
  private ventas = inject(VentasService);
  private avisos = inject(AvisosService);
  private documentosApi = inject(DocumentosService);

  /** Abre la imagen o el PDF original en otra pestaña. */
  urlArchivo(id: number) {
    return this.documentosApi.urlArchivo(id);
  }

  /** Viene de la URL /ventas/:orderNumber */
  orderNumber = input.required<string>();

  venta = signal<Venta | null>(null);
  form: DatosKyc = {};
  guardando = signal(false);
  /** El formulario de "¿Quién pagó y cómo?" solo se abre al darle Editar (o si la venta no tiene datos todavía). */
  editandoPago = signal(false);
  tieneDatosPago = computed(() => {
    const v = this.venta();
    return !!v && !!(v.dpi || v.banco_origen || v.cuenta_origen || v.tipo_cuenta || v.banco_propio || v.no_comprobante);
  });

  /** Se muestran los nombres para las fotos solo si falta alguna (DPI frente, reverso o depósito). */
  faltanFotos = computed(() => {
    const tipos = (this.venta()?.documentos ?? []).map((d) => d.tipo);
    return !['DPI_FRENTE', 'DPI_REVERSO', 'COMPROBANTE'].every((t) => tipos.includes(t as never));
  });

  cancelarEdicion() {
    const v = this.venta();
    if (v) this.llenar(v);
    this.editandoPago.set(false);
  }

  readonly bancos = ['Bac', 'Bi', 'Banrural', 'Bantrab', 'GyT', 'Promerica', 'Industrial', 'Bam', 'Azteca', 'Agromercantil', 'Ficohsa', 'Inmobiliario', 'Vivibanco'];

  ngOnInit() {
    this.ventas.obtener(this.orderNumber()).subscribe((v) => this.llenar(v));
  }

  tasaManual = '';

  guardarTasa(quitar = false) {
    const tasa = quitar ? '' : this.tasaManual.trim();
    if (!quitar && !tasa) { this.avisos.error('Escribe la tasa de compra.'); return; }
    this.ventas.guardarTasaCompra(this.orderNumber(), tasa).subscribe((v) => {
      this.llenar(v);
      this.avisos.ok(quitar ? 'Tasa quitada: la ganancia queda pendiente.' : 'Tasa de compra guardada.');
    });
  }

  guardar() {
    this.guardando.set(true);
    // Solo se mandan los campos con valor (un campo vacío no borra lo que ya está guardado).
    const datos: DatosKyc = {};
    for (const [k, val] of Object.entries(this.form)) if (val) datos[k as keyof DatosKyc] = String(val).trim();
    this.ventas.guardarKyc(this.orderNumber(), datos).subscribe({
      next: (v) => {
        this.llenar(v);
        this.guardando.set(false);
        this.editandoPago.set(false);
        this.avisos.ok('Datos guardados.');
      },
      error: () => this.guardando.set(false),
    });
  }

  /** Nombres de archivo que debe usar para esta orden. */
  nombreArchivo(sufijo: string) {
    const v = this.venta();
    // Sin DPI todavía se muestran X donde va el número del DPI (13 dígitos).
    return `${v?.order_number}_${v?.dpi || this.form.dpi || 'XXXXXXXXXXXXX'}${sufijo}`;
  }

  private llenar(v: Venta) {
    this.venta.set(v);
    this.tasaManual = v.tasa_compra_manual === null ? '' : String(v.tasa_compra_manual);
    this.form = {
      dpi: v.dpi ?? '',
      bancoOrigen: v.banco_origen ?? '',
      cuentaOrigen: v.cuenta_origen ?? '',
      tipoCuenta: v.tipo_cuenta ?? '',
      bancoPropio: v.banco_propio ?? '',
      noComprobante: v.no_comprobante ?? '',
    };
  }
}
