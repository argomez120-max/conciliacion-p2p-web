import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FacturasService } from '../../services/facturas.service';
import { AvisosService } from '../../core/avisos.service';
import { Factura, FacturaPendiente } from '../../models/factura.model';
import { hoy, inicioDeMes } from '../../core/fechas';
import { Copiar } from '../../shared/copiar';

@Component({
  selector: 'app-facturas',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink, Copiar],
  templateUrl: './facturas.html',
})
export class Facturas implements OnInit {
  private facturas = inject(FacturasService);
  private avisos = inject(AvisosService);

  fecha = hoy();
  todasLasFechas = false;
  pendientes = signal<FacturaPendiente[]>([]);
  emitidas = signal<Factura[]>([]);

  /** Orden que se está registrando y lo que se escribe en el formulario. */
  abierta = signal<string | null>(null);
  form = { serie: '', numeroDte: '', autorizacion: '' };

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.facturas.pendientes(this.todasLasFechas ? undefined : this.fecha).subscribe((p) => this.pendientes.set(p));
    this.facturas.emitidas(inicioDeMes(), hoy()).subscribe((e) => this.emitidas.set(e));
  }

  abrir(orderNumber: string) {
    this.abierta.set(orderNumber);
    this.form = { serie: '', numeroDte: '', autorizacion: '' };
  }

  copiar(texto: string) {
    navigator.clipboard.writeText(texto).then(() => this.avisos.ok('Copiado'));
  }

  guardar(p: FacturaPendiente) {
    if (!this.form.serie || !this.form.numeroDte) {
      this.avisos.error('Escribe la serie y el número del DTE que te dio el SAT.');
      return;
    }
    this.facturas.registrar(p.order_number, { ...this.form, nitReceptor: p.nit_receptor }).subscribe(() => {
      this.avisos.ok('Factura registrada.');
      this.abierta.set(null);
      this.cargar();
    });
  }

  anular(f: Factura) {
    if (!confirm(`¿Anular la factura ${f.serie}-${f.numero_dte}? Recuerda anularla también en el SAT.`)) return;
    this.facturas.anular(f.order_number).subscribe(() => {
      this.avisos.ok('Factura anulada.');
      this.cargar();
    });
  }
}
